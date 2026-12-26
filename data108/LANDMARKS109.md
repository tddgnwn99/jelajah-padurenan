# V10.9 landmark prototype

Source coordinates come exclusively from the existing OSM environment and road packs (© OpenStreetMap contributors, ODbL). 217 named public POIs and two road-reference points are available in the current pack. No external account or paid source is required. Road references are snapped only within 2 m to the known OSM way IDs.

The expanded mode's Lokasi panel gains searchable destinations. Selecting one uses the original GPS pin and route display, never teleport or auto-drive. The target is a mapped road access point, not a proven entrance. The POI's true mapped coordinate is preserved in the catalog. Some destinations are unreachable due to conservative source topology/road clearance; the pin still allows ordinary exploration. Visit is a stopped-player informational interaction near access, not a building interior. No named parking is available in this pack; no parking claim or Al-Muhtadin location is invented.

Weather/time already exist in original Suasana controls and the shared renderer; preserve them. All buildings and generic embellishments remain as in V10.8. No map geometry, collision, save schema or service worker settings altered.

Run `node tools/test-landmarks109.cjs` from repo. Browser UI integration is a prototype requiring device QA and parent integration into the V10.9 build.
