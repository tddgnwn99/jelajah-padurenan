#!/usr/bin/env python3
"""Create compact exact-ID source attribution from the full screened manifest."""
import sys,gzip,json,hashlib,os
src,out=sys.argv[1:]
def sha(p):return hashlib.sha256(open(p,'rb').read()).hexdigest()
m=json.load(gzip.open(src,'rt'));assert len(m)==51087
a={'format':'padurenan-source-attribution-compact-v1','count':len(m),'release':'2026-12-16.0','full_manifest_sha256':sha(src),'input_parquet_sha256':'f5cb9f4b5b4385d5045093481588874e9f722c26a977f45830d533eff5212545','pack_sha256':'1dcd8294466d4ff284f5db9b100e0be1e95e907796f701464db0f0e7b36d9720','columns':['id','gers_id','provider','geometry_confidence','geometry_sources','non_null_source_fields'],'rows':[[r['id'],r['gers_id'],r['provider'],r['geometry_confidence'],r['geometry_sources'],{k:v for k,v in r['source_fields'].items() if v is not None and k!='id'}] for r in m]}
with open(out,'wb') as f:
    with gzip.GzipFile(fileobj=f,mode='wb',mtime=0,compresslevel=9) as g:g.write(json.dumps(a,separators=(',',':'),ensure_ascii=True).encode())
print(os.stat(out).st_size,sha(out))
