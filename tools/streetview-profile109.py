#!/usr/bin/env python3
"""Build bounded visual reference profiles from manually inspected Street View audit.
Reads local OSM source ZIP and structured review JSON only. No imagery/network access.
No road shape, width, height, map name or collision changes are generated.
"""
import argparse,json,zipfile,math,re
from pathlib import Path
LAT0,LON0=-6.3252614,106.9882698
S,C=math.sin(math.pi/12),math.cos(math.pi/12)
def project(p):
    n=(p[0]-LAT0)*110580; e=(p[1]-LON0)*110650
    return (-S*n+C*e,-C*n-S*e)
def nearest(p,line):
    best=None
    for a,b in zip(line,line[1:]):
        dx,dz=b[0]-a[0],b[1]-a[1]; l=dx*dx+dz*dz
        if l<=1e-12: continue
        t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l))
        x,z=a[0]+dx*t,a[1]+dz*t; d=math.hypot(p[0]-x,p[1]-z)
        if best is None or d<best[0]:best=(d,x,z)
    return best
def material(s):
    q=s.lower()
    if any(k in q for k in ('ambiguous','unclear','uncertain','likely','unknown','side lane','concrete/asphalt','paved-looking','pavement/concrete')): return None
    if 'interlock' in q or 'herringbone' in q or 'brick paver' in q: return 'interlock'
    if 'asphalt' in q: return 'asphalt'
    if 'concrete' in q and not ('apron' in q and q.find('paved')>=0 and q.find('paved')<q.find('concrete')):return 'concrete'
    if any(k in q for k in ('compacted brown dirt','compacted dirt','gravel/earth','gravel/soil','unpaved gravel','rough earth','earth lane')):return 'dirt'
    return None
def cues(s):
    q=s.lower()
    canopy='sparse' if any(k in q for k in ('sparse tree','few trees','sparse vegetation','few tree')) else 'dense' if any(k in q for k in ('dense tree','dense tropical','dense bamboo','dense shade','dense shrubs','lush','canopy','banana grove','mature shade','heavily treed')) else 'moderate'
    verge='drain' if any(k in q for k in ('drain','ditch','channel')) else 'landscape' if any(k in q for k in ('landscap','median','planting','grass verge','green verge')) else 'soil' if any(k in q for k in ('dirt','gravel','red earth','soil','dusty','leaf litter')) else None
    facade='industrial' if any(k in q for k in ('industrial','warehouse','workshop','compound gate','construction shop','material shop')) else 'commercial' if any(k in q for k in ('shop','warung','stall','retail','kiosk','commercial','storefront','warteg')) else 'residential' if any(k in q for k in ('home','house','residen','gated terrace','carport','tile-roof')) else 'open' if any(k in q for k in ('open land','open lot','vacant','field','grassland','landfill','cultivated')) else None
    return canopy,verge,facade
def build(audit,osm):
    rows=audit['points']+[dict(r,cell=[r['id']]) for r in audit.get('anchors',[]) if r.get('way')]
    ids={str(r['way']) for r in rows}
    lines={}
    for w in osm['elements']:
        if str(w.get('id')) in ids and w.get('type')=='way':
            lines[str(w['id'])]=[project([p['lat'],p['lon']]) for p in w.get('geometry',[])]
    out=[]; rejected=[]
    for r in rows:
        cell=','.join(map(str,r['cell']))
        if not r['status'].startswith('exact') or not r.get('actual') or not (r['latest'].startswith('yes') or r['latest'].startswith('only-offered')):
            rejected.append({'cell':cell,'reason':'adjacent/unknown coordinates or latest unconfirmed'});continue
        u,v=project(r['requested']),project(r['actual'])
        offset=math.hypot(u[0]-v[0],u[1]-v[1]); match=nearest(v,lines.get(r['way'],[]))
        if offset>25 or not match or match[0]>15:
            rejected.append({'cell':cell,'reason':'offset >25m or observed point not close to same OSM way','offsetM':round(offset,1),'wayDistanceM':round(match[0],1) if match else None});continue
        canopy,verge,facade=cues(r['cues']);surface=material(r['surface'])
        out.append({'cell':cell,'way':r['way'],'x':round(match[1],2),'z':round(match[2],2),'surface':surface,'canopy':canopy,'verge':verge,'facade':facade,'date':r['date'],'confidence':'confirmed','offsetM':round(offset,1),'wayDistanceM':round(match[0],1),'observedOnly':True})
    return out,rejected
def main():
    p=argparse.ArgumentParser();p.add_argument('audit');p.add_argument('osmzip');p.add_argument('js');p.add_argument('report');a=p.parse_args()
    audit=json.loads(Path(a.audit).read_text());raw=json.loads(zipfile.ZipFile(a.osmzip).read('osm.json'));rows,rejected=build(audit,raw)
    Path(a.js).write_text("'use strict';\n// Manually observed local references only; no panorama imagery.\nglobalThis.STREET_PROFILE109_DATA="+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+";\n")
    Path(a.report).write_text(json.dumps({'profiles':rows,'withheld':rejected},ensure_ascii=False,indent=2)+'\n')
    print(f'{len(rows)} bounded matched profiles; {len(rejected)} withheld; {sum(bool(r["surface"]) for r in rows)} explicit surface cues')
if __name__=='__main__':main()
