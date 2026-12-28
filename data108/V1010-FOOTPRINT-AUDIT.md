# V10.10 actual-footprint density/renderer audit (held 7485f697)
Counts measured at the eight previous QA **requested** road camera points (K Teknik edge38572, .45 interpolation; other audited profile coordinates), not reconstructed exact screenshot camera. Distance is minimum from requested point to polygon edge/interior, not centroid. Each cell gives counts at radii 25/50/100/250m. Original OSM flags8 withheld conflicts were zero in every 250m pocket; all nearby OSM records have estimated heights unless tags indicate otherwise.
| View | Eligible OSM | Screened ML | Optional illustrative | Nearest eligible OSM edge m |
|---|---:|---:|---:|---:|
| K Teknik | 0/0/1/3 | 0/0/1/33 | 5/8/8/8 | 92.2 |
| K Teknik rumah hijau | 0/0/1/3 | 0/0/1/33 | 5/8/8/8 | 92.2 |
| Vida | 0/1/6/11 | 0/0/3/33 | 0/0/0/0 | 41.2 |
| Pangkalan 2 | 0/5/12/128 | 0/2/7/30 | 3/7/10/16 | 28.4 |
| -2,1 | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 270.6 |
| -4,1 | 0/0/0/58 | 1/3/7/12 | 2/6/6/6 | 145.5 |
| 0,1 | 0/0/0/0 | 1/4/13/27 | 7/8/8/8 | 429.6 |
| 2,-2 | 0/2/4/46 | 0/0/0/0 | 6/7/7/7 | 27 |
K Teknik retained user-reviewed green house is a separate authored envelope, not part of OSM counts. Source pack has 63,010 OSM buildings total, but sparse actual road-adjacent data at these review points. In particular OSM nearest K Technik edge=92.2m, Vida=41.2m, Pangkalan2=28.4m, -2,1=270.6m, -4,1=145.5m, 0,1=429.6m, 2,-2=27m.

Actual CPU mesh generation with exact vendored THREE and final environment108.js, native source data, typed materials and composed 463 ML+407 illustrative:
- Tested union of nearest 16 tile candidates over all eight positions (102 unique tiles, broad range580m; supersets nearest9 Eco/Mid).
- 3,874 eligible building records, 3,874 emitted; 0 budget drops, 0 triangulation failures, 0 non-finite terrain failures. Largest tile -6:5 549 buildings /37,122 vertices vs96,000 cap. This was source geometry generation, not physical-device frame rendering.
- Tile-owner coverage checked against nearest9/16; no nearby owner omissions at <=100m and <=250m in the broad apron. Actual Eco/Mid range75/110 with 160m preload, nearest9; 100m local owner coverage retained.
- Source mode mask=false; explicit retained landmark18m filter cannot remove nearby real source buildings where none exist. Absolute x/y/z vertices, exact source rings, DoubleSide legacy shader, shared adaptGroup preserves coordinates except circle boundary clipping.
- Intentional atmospheric haze `smoothstep(7,reach+cameraY*.64,d)` substantially fades distant OSM geometry, especially K Teknik first source building at92m. Eco reach75, Mid110. Increasing source-only haze reach could reveal existing distant shapes but cannot replace missing local source footprint records; not changed here.

Conclusion: sparse imagery is principally actual input coverage, not a dropped mesh/LOD bug at audited locations. Do not invent verified houses or treat illustrative/ML as exact road-facing appearance. No runtime change made; prioritize source-verified missing polygons/photogrammetric user-owned photos, then distinct measured appearance.