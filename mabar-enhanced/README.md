# V10.10 enhanced room negotiation — staged only

This isolated candidate does not change the deployed V10.9 `/room109` Worker, its secret, endpoint, room contract, or legacy clients. The default **Kompatibel V10.9** room remains the old 424-building collision contract. New explicit **Peta lengkap (versi sama)** rooms use separate `/room1010`, `v1010-room-1` and E- prefixed codes, separate SQLite Durable Object namespace per exact map token. Legacy code has six characters, enhanced code is E- plus six. Old/new mixed clients select legacy; an enhanced room cannot change map under players and old/mismatching clients are rejected before join. No silent downgrade or switching existing rooms. After rejection the player may explicitly choose legacy while solo is restored.

## Build contract and runtime gate

Generate a token using `map-token.cjs`: include exact SHA-256 and length of network, DSM, base, supplement, full-source pack, height metadata, and collision logic file plus any other collision-affecting files. Supply a new policy revision for geometry transforms, layer semantics, movement/collision/render contract changes. The token locks source/all sourced roofprints ON and optional generic/inferred layer OFF. Do not use the fixture digest in production. Browser runtime must verify loaded bytes/metadata correspond exactly to manifest, ensure collision geometry has loaded and player is safely placed, and expose the synchronous bridge before or after UI initialization:

```js
window.PadurenanRoomGeometry1010 = {
  getMapToken() { /* null until exact source data and collision policy verified */ },
  lock(map) { /* atomic source mode switch, force locked layers, block user toggles;
       return {ok:true,map} only after collision state safe; otherwise {ok:false} */ },
  isLocked(map) { /* true only if the active collision map is still exact */ },
  unlock(map) { /* restore previous solo choices safely and clear lock */ }
};
```

No bridge implementation or engine proof is claimed here. Without static reviewed `MABAR1010_WSS` (wss, exact path /room1010), `MABAR1010_MAP`, verified matching bridge, and legacy endpoint on the exact Pages origin, enhanced mode is hidden. UI polls local readiness only (existing render/update tick; no background network request), locks before connecting, preserves lock during reconnect grace and releases on rejection/leave/expiry. Invalid lock prevents peer movement/ghosts; a proper bridge must fail closed and restore solo collision safely. The UI does not set the production endpoint.

## Separate Worker

Use separate staging config `wrangler.enhanced.jsonc`, with workers_dev:false, DO `ROOMS1010`/EnhancedRoomCoordinator. Required environment variables are `MABAR1010_MAP` (one approved build token) and `MABAR1010_SECRET` (new secret, ≥32 bytes; no credential in source). The original deployed worker is not imported or altered. The configured token is server-validated before create/join/resume; signed reconnect token is bound to version, map, room, identity, JTI and expiry; map is also bound to reservation. Changing map config while players are connected is forbidden operationally: use a new staged endpoint or drain existing rooms then coordinate frontend/config update, never hot-switch mismatched players. Exact origin browser checks deter cross-site access but are **not authentication**; room code invitation beta, no authoritative physics or anti-cheat. Same quotas/caps and no keep-awake timers as legacy. No paid service, deploy, or account settings in this candidate.

## Local tests

Use Node v24 and pinned dependency versions from the existing verified lock: wrangler 4.177.0 (transitive miniflare 5.20261217.1 and esbuild 0.28.2), ws 8.23.4. In a dedicated local folder place worker-enhanced.mjs, updated mabar109-protocol.js, staged mabar109-ui.js, test-mf.cjs, and exact legacy fixtures from source refs below. Install via the existing pinned package lock. Run `node test-mf.cjs`. Actual local Miniflare/workerd runs two separate SQLite DO workers with real loopback WS clients and exact Origin fixture. Verified enhanced create/join + movement; wrong map and old client rejected; E-code separation; map-bound resume + replay rejection; separate old/new mixed legacy room; actual staged UI code via fake DOM and fake geometry bridge exercising gate, lock, mismatch release, explicit fallback, and loss of lock. Full browser engine/collision bridge and external WSS tests still required before live. Local Wrangler CLI failed host network interface enumeration; no deploy attempted. Supported Miniflare local runtime succeeded.

Legacy fixture source refs: `worker.mjs` from v10.9-cloudflare-dashboard blob 22f5de6b7308a2c4ed781cde86bf4287e7eefc3c; legacy protocol from candidate fb75aedcb9e0b7fe0a744f6e64b2dc1ff82ab052 blob 1a9cfa59c1bd5331a2fe768eaf03fc484258d894. Rename exact copies to legacy-worker.fixture.mjs and legacy-protocol.fixture.js only within local staging dir, never deploy fixtures.
