'use strict';
/* Exact OSM tags are source evidence; colors/texture classes approximate
 * appearance. Never change topology, width, elevation, restrictions or flags. */
(function(root){
const paints=Object.freeze({
 asphalt:{color:0x535c5d,kind:1,enhancedKind:18},
 concrete:{color:0xb5aea0,kind:1,enhancedKind:1},
 'concrete:plates':{color:0xb6b0a2,kind:1,enhancedKind:1},
 paving_stones:{color:0xa89a8a,kind:3,enhancedKind:3},
 sett:{color:0x97918a,kind:3,enhancedKind:3},
 unpaved:{color:0x93785c,kind:0,enhancedKind:17},
 ground:{color:0x88674b,kind:0,enhancedKind:17},
 dirt:{color:0x88674b,kind:0,enhancedKind:17},
 compacted:{color:0x9b8b71,kind:0,enhancedKind:17},
 gravel:{color:0xa09178,kind:0,enhancedKind:17}
});
function sourceRoadTag1010(e){return typeof root.roadTags1010?.lookup==='function'?root.roadTags1010.lookup(e?.way):null}
function sourceRoadPaint1010(e,base){
 const t=sourceRoadTag1010(e);if(!t||!base||!t.surface||!Object.hasOwn(paints,t.surface))return base;
 // Preserve elevated/bridge/tunnel and restricted graph materials. Guard
 // explicitly classified foot/path/step segments even if a caller omits flags.
 if((e.flags&12)||t.bridge==='yes'||t.tunnel&&t.tunnel!=='no'||t.railway&&t.railway!=='no'||['footway','path','steps','cycleway','pedestrian','construction','proposed'].includes(t.highway))return base;
 return {...base,...paints[t.surface],localDirt:false,sourceSurface:t.surface,sourceSurfaceLocked:true};
}
const api={sourceRoadTag1010,sourceRoadPaint1010};Object.assign(root,api);if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
