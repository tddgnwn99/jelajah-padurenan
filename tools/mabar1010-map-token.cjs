'use strict';
// Build-only map identity generator for a reviewed, immutable enhanced collision contract.
// Usage: node map-token.cjs --policy=<reviewed-runtime-policy> network=... dsm=... base=... supplement=... full=... height=... collision=...
const fs=require('node:fs'),crypto=require('node:crypto');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const args=process.argv.slice(2),policyArg=args.shift()||'',policy=policyArg.startsWith('--policy=')?policyArg.slice(9):'';
if(!/^[a-z0-9][a-z0-9._-]{2,79}$/.test(policy))throw Error('Explicit map policy revision required');
const files={};for(const s of args){const i=s.indexOf('=');if(i<=0||!s.slice(i+1))throw Error('Each input must be key=filename');const key=s.slice(0,i);if(!/^[a-z][a-z0-9-]{0,39}$/.test(key)||Object.hasOwn(files,key))throw Error('Duplicate/invalid key '+key);const bytes=fs.readFileSync(s.slice(i+1));if(!bytes.length)throw Error('Empty map input '+key);files[key]={sha256:sha(bytes),bytes:bytes.length}}
for(const key of ['network','dsm','base','supplement','full','height','collision'])if(!Object.hasOwn(files,key))throw Error('Missing '+key);
const manifest={schema:'padurenan-enhanced-collision-v1',policy,mode:{source:true,allSourceRoofprints:true,optionalGeneric:false},assets:Object.fromEntries(Object.entries(files).sort(([a],[b])=>a<b?-1:a>b?1:0))};
const canonical=JSON.stringify(manifest);console.log(JSON.stringify({token:'padurenan-v1010-geo-sha256:'+sha(canonical),...manifest},null,2));
