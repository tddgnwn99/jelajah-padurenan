'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),z=require('node:zlib'),path=require('node:path');
const d=process.argv[2]||path.resolve(__dirname,'../docs'),T=require(path.resolve(d,'vendor/three.min.js'));
const N=require(path.resolve(d,'fusion108-network.js')),E=require(path.resolve(d,'environment108.js'));
const {splitSourceMesh1012}=require('../docs/source-culling1012.js');
const pack=n=>JSON.parse(z.gunzipSync(fs.readFileSync(path.resolve(d,'data108/'+n+'.json.gz'))));
const f=N.Fusion108;f.sourceEverywhere=true;f.setSources(pack('network'),pack('terrain'),pack('environment'),E.parseEnvironment108,pack('supplement-ml'),'verified',pack('supplement-full1011'),'verified',pack('supplement-kt-guard1011'),'verified');
const env=E.createEnvironment108(T,f.environment,(x,z)=>N.sampleDSM(f.terrain,x,z));
function inspect(mesh){const p=mesh.geometry.getAttribute('position'),c=mesh.geometry.getAttribute('color'),k=mesh.geometry.getAttribute('surfaceKind1010');const out=[];for(let i=0;i<p.count;i+=3){let row=[];for(let j=i;j<i+3;j++)row.push(p.getX(j),p.getY(j),p.getZ(j),c.getX(j),c.getY(j),c.getZ(j),k.getX(j));out.push(JSON.stringify(row))}return out}
const tiles=[...f.environment.tiles].sort((a,b)=>b[1].buildings.length-a[1].buildings.length).slice(0,8);
const summary=[];for(const [id,t] of tiles){const [tx,tz]=id.split(':').map(Number),g=new T.Group();env.addTile(g,tx,tz);const mesh=g.children[0];assert.ok(mesh);const before=inspect(mesh).sort();const n=splitSourceMesh1012(T,g,mesh);if(n){const after=g.children.flatMap(inspect).sort();assert.deepEqual(after,before);assert.ok(g.children.every(m=>m.geometry.boundingSphere&&m.geometry.boundingBox&&m.frustumCulled));}summary.push({id,triangles:before.length,submeshes:n,vertices:g.children.reduce((n,m)=>n+m.geometry.getAttribute('position').count,0)});}
assert.ok(summary.some(t=>t.submeshes>1));console.log('PASS exact triangle/color/kind multiset partition on actual 8 densest tiles',JSON.stringify(summary));
