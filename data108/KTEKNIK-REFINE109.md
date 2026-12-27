# V10.9 K Teknik visual refinement (candidate, not published)

## Observed evidence
Google Maps Street View [samping K Teknik](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-6.3252614,106.9882698&heading=106.88&pitch=-5&fov=85), panorama shows **Jan 2019**, reviewed again 28 Dec 2026 WIB. Rotating from the green house side to the adjacent lane showed:
- dark compacted reddish-brown bare soil, leaf litter, scattered broken gravel, not an asphalt surface;
- large close trunks, dense crown over the lane, dappled shade, timber piles beside the lane and lush understory;
- pale green wall with repaired/cracked plaster, timber eaves and clay roof tiles.

Teddy independently confirmed unpaved K Teknik ground, leaves and trees. Panorama date does not establish present exact tree/object locations. OSM source way 573343298 is an unnamed living_street near the house but has no surface tag; its source alignment differs from the V10.7 authored lane. The source approach's localized cosmetic soil represents the reviewed area's visual character, **not a newly verified OSM surface attribute nor a coordinate-aligned road survey**.

## Implementation
- Keep authoritative OSM road edges, DSM, collision, width, centerlines, route and retaining the original reviewed V10.7 green-house model as before.
- Only actual source edges 38570–38573 (four of six segments on way 573343298, constrained midpoint within 60m and endpoints within 75m of local origin) use a dark warm soil/even organic pigment. Existing road Y +0.13m and terrain Y -0.035m unchanged. Local terrain color blends smoothly within 48m of (4,16), water unchanged.
- Optional deterministic leaf decals follow exact triangulated road top (+0.025m visual only), 140 per tile Eco / 220 per tile higher tiers. They are cosmetic, hidden synchronously with Detail ilustratif OFF.
- Up to six tall scaled existing tree symbols, selected near actual source road only, using retained/source building/tree/road clearance and existing inferred 16k vertex budget. No assumed exact tree positions/species, no panorama images/texture reuse. Optional layer controls both tree/leaf detail. Existing authored default V10.7 remains separate and unchanged.

## Verification
Actual live source-pack bytes parsed via Node: 76,590 edges, 4/6 target way edges, 19 clipped road pieces. Actual Three source pack renderer (Node, Standard fallback geometry, no WebGL screenshot) Eco near edge 38572: 4 active tiles, pending 0/0, 6 added local trees, 142 leaf decals, 12,984 total near vertices; inferred OFF clears leaf/tree counts. Browser same-angle A/B fixture compares the unchanged source arrival and actual lane position for v1091 vs candidate Eco and Seimbang, with V10.7 original screenshot separate because its authored coordinates are not aligned. Physical phone FPS not measured.
