# V10.10 dense review (candidate, NOT LIVE)

Built after Teddy approved further environment detail. Current public V10.9 online Mabar and original detailed/default V10.7 remain unchanged. Candidate is opt-in/source 5 km on separate branch.

- Actual OpenStreetMap road network (76,590 edges), terrain source and original mapped footprint geometry unchanged.
- 463 optional screened source-derived ML roofprints, including existing 424 V10.9 + previously reviewed 39 from two pockets. Shape estimates, not surveyed buildings.
- Separate optional **illustrative building mass layer** based on manually observed local Street View building-class cues; positions, shapes and styling approximate, not actual/surveyed buildings or claimed identities. Stable generated polygons, renderer and physical collision share the same polygons. No placement on existing legal roads/water/source buildings/ML or retained K Teknik landmark. Source saved vehicle/player intersections disable unsafe layer rather than moving or deleting progress.
- Existing opaque visual-only source houses removed to prevent invisible collision mismatch. Local near scenery is vegetation/ground detail and low illustrative accents; no new surveyed identities.
- Source mode retains original V10.7 separate default/save and v1092 public Mabar protocol. During Mabar, candidate suspends illustrative masses and 39 new ML footprints, using same original 424 source-ML subset if enabled; room exit restores solo layers only if all own player/vehicle positions clear. Temporary room compatibility does not overwrite saved layer preference. Existing independent save histories unchanged.
- Candidate cache namespace v1010r3. On upgrade from live v1092, verified identical OSM/terrain/environment packs are reusable, changed 463-row ML pack is fetched, not incorrectly copied from old cache. User should review actual matched images and test physical HP before any live release.
