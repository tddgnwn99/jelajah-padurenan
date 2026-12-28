# V10.12 Reimagined — pilot (held review, not live)

Baseline live V10.11 commit `f43d16dff9835abed01f50874ed01e35f5cc4a7a`; V10.7 original world remains the default. This is an art-directed 245 m pilot centred in local K Teknik corridor (90,42), covering Rumah Hijau, Saung/Simpang and Jemuran feeder. It is not a new geographic survey. No road segment, route distance, source building or terrain sample was changed. No imagery traced, no invented named buildings.

- Tier S: retained authored Rumah Hijau/wood yard/porch and mapped source roads; exact existing visual assets retained. The authored yard camera is about 48.6 m off nearest OSM edge; this is a known source gap, not a new routable road.
- Tier A: existing mapped OSM and ML footprints retain exact polygon/height data where available; near walls have V10.7-inspired facade details within the existing wall envelope: windows, strips, tiling, recessed gate and canopy appearance. Tagged source wall colours kept.
- Tier B: local artist-designed ordinary lot motifs derived from existing V10.7 `world.js` positions, footprints and paint palette. Runtime rejects source/own polygons, roads (1.7 m margin beyond half-width), protected land/water, actual mapped trees/POI, retained yard/district solids and steep grade. Accepted motifs may shift at most 6 m and shrink to 83%; preserves mapped geometry and known open spaces. Explicitly artistic estimates, not faithful building identities. These solid models use identical render/collision polygons in Solo and are disabled in legacy public Mabar, avoiding mixed collision topology. New Solo preference can be turned off.
- Four visual layers: close ground litter/plant pots, roadside tropical foliage, mid-ground modular facades, existing source skyline. Additional detail is one near batch capped at 2,800 Eco / 4,500 Mid vertices; no extra global source tiles. No guessed utility wires. Existing V10.11 trees/utility spans and environment elsewhere retained.
- If an old saved player or vehicle occupies an artistic lot, it is automatically disabled with a safety notice. Old saves remain separate from V10.7. Re-enable only when clear.
- Public Mabar retains exactly 424 ML collision polygons plus prior authored geometry, and restores Solo layer on leave if clear. No Worker/account changes. Full online shared Reimagined collision is not claimed.
- Actual HP FPS not verified. Existing 60-second phone diagnostics retained; use same route and compare Eco/Mid in continuous motion. Headless SwiftShader QA is comparative, not real phone performance.

Source provenance and licences: unchanged from REFERENCES-1011.md and data108/V1010-FULL-MASTER-SCOPE.md. Existing OSM road widths mostly estimated; Copernicus DSM not measured pavement. Reimagined appearance and new artistic lot height/colour/shape are estimates.

## R2 frontage refinement

Fixed local source-oriented frontage (ordinary artistic lot motifs) and a few thin boundary segments recall the V10.7 feeder wall and narrower residential visual corridors, with unchanged mapped roads/terrain. Each footprint is screened against actual source and existing authored geometry, protected spaces and collision. Additional fictional courtyard residents use existing rig/animation, only when the actual static paths and entity spacing are clear; legacy Mabar disables the local residents and opaque artistic overlay. Dense source triangle batches may be partitioned into 128m frustum-culled groups, preserving every vertex, pigment, and source collider exactly; actual software and device performance are separately evaluated.

## R3 authored adjacency

Only explicit adjacent ordinary houses present in V10.7's world.js are allowed closer to the retained radius, with exact runtime static barriers and source geometry checked. The green house envelope, timber opening, parking access and local pedestrian passage remain protected. Added bounded V10.7-style garden clusters at safe edges, not inside the road or timber area. These are artistic estimates, never new mapped identities.
