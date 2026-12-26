# V10.9 street-context layer

Digital map labels, not physical signs or proof of actual building appearance. Four reviewed OSM road reference points: K Teknik access way 573343298 (unnamed living_street), Jalan Tirta Utama / Vida way 573343610 (unclassified), Jalan Pangkalan 2 way 264713255 (tertiary), Jalan Mirah 4 way 476405533 (residential). Way IDs and coordinates verified from current local network pack. © OpenStreetMap contributors, ODbL.

At nearby source roads, display actual OSM name and road type, falling back to class where unnamed. K Teknik is a project/user reference, not a source road name. Floating digital labels for two nearby reviewed approach points at most, 85m range, only on-screen; conservative source-footprint crossing check helps avoid through-wall markers. No new building shape, collision, fabricated landmark or physical real-world sign. Toggle in Lokasi persists locally; hidden in photo, focus, flight, orbit, menu, home, background and legacy mode. No added draw calls, 5 Hz update, DOM only; phone performance requires physical-device test.

Run node tools/test-streetcontext109.cjs for actual source pack checks. Browser rendering and controls need QA.

HUD safety: measured visible control rectangles dock the row below overlapping top HUD, or suppress it when there is no clear upper-screen slot. Projected digital markers overlapping any visible HUD or another marker are omitted. Hidden CSS-only panels no longer suppress labels. Browser acceptance in tools/qa-streetcontext109.cjs checks both mobile orientations, row/pin overlap, toggle, legacy.
