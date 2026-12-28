# V10.10 source-map review candidate — NOT LIVE

Candidate tested at 7d957a0f97bee1073593388fe2a88f487fcad5d9. Live V10.9 online Mabar release is independent, commit 92be8e686865eb443f64cb2d8bc94c9c49050121; do not replace it with this review branch. Integrate the Mabar additive changes and rerun cache/save/online checks if the visual candidate later receives approval.

## Actual QA
[Seven-location real browser QA PASS](https://github.com/tddgnwn99/jelajah-padurenan/actions/runs/52171039032): K Teknik, Vida, Pangkalan 2, Pangkalan 4, Gang Arjuna, Rawa Tengah, Kelapa Dua; 28 matched source-world screenshots at Eco and Seimbang, separate authored V10.7 control (not a geographic camera match). All source collision-safe, exact same camera, original 76,590 OSM edges, identical road and terrain vertex counts, no page/render/HTTP errors besides ignored optional favicon. Original mode remains 353 legacy segments.

463 optional screened source ML roofprints accepted by actual runtime: Vida 275, Pangkalan 2 149, Gang Arjuna 12, Rawa Tengah 27. All 39 new roofprints have working collision ON and OFF with visible layer; no geometry, pocket, road, building, water or budget rejection. K Teknik no accepted new source roofs; retained source-clear authored detail preserved.

Local inferred decor remains capped 16k existing vertices + K Teknik module ≤2.5k Eco /4.8k normal; in actual K Teknik test near groups 15,018 total vs 13,020 baseline (22 plants), all inferred detail disabled by toggle. Eco median rendered triangles across the seven points 8,504 → 9,274, calls 13 → 14; Seimbang 13,336 → 15,166, calls 19 → 20. Median sampled CPU draw submission ≈0.2 ms unchanged Eco, ≈0.4→0.3 ms Seimbang under same headless software GL; this is not GPU time or physical phone FPS, and no smoothness guarantee.

## Honest visual verdict
Local dirt, concrete and interlock material cues, small understory foliage and some source-estimated houses are observably improved. Gap to richly authored V10.7 remains substantial; mapped/source footprint density is sparse in numerous places, facade heights/materials illustrative, and actual Street View verified at representative grid cells rather than every road. Vida/Pangkalan scenery remains sparse and K Teknik same-camera approach has much thinner canopy than authored control. Do not claim visual parity, complete physical survey, or release until user review. Old detailed world remain unchanged.
