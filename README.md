# frisia-royal-century
A historical grand strategy and royal dynasty simulation starting in 1946.

Version 0.2.0 — Industrial Foundations. Run npm test; serve the root via HTTP.

Version 0.2.3 — Urban Development. Run npm test (17 tests).

## v0.3.0 — National Economy
Static HTML/ES modules, no build step. Serve root over HTTP (e.g. python -m http.server 8000). Run npm test (22 tests). Upload archive contents to repository root for Vercel. Old saves retain schema 1 and initialize additional macro fields. Browser verification pending; see docs/PROJECT_STATE.md.

## v0.5.0 — Government & Royal Authority
Royal Council offers four national directions with a six-month cooldown. Approval, stability and parliamentary support update automatically. No elections or cabinet appointments are simulated. All player-facing monetary values use USD at fixed 4 FM/USD; internal accounting and saved monetary fields remain FM for compatibility. USD debt input converts back to internal units. No live FX. Browser interaction not tested.

## v0.6.0
Eight bilateral partners, diplomatic visits, trade agreements, embargoes, one-time reconstruction aid, historical chronicle. Research and defence agreements are flags for future systems. Trade uses shared public market stocks, not separate foreign economies. USD display; FM internal. Browser not tested.

## v0.7.0
31 research technologies, 14 unlockable facility recipes, six branches, year and prerequisite gates, one funded project at a time, research cooperation acceleration, industry and agriculture output bonuses. Dedicated workspace pages preserve map state. Existing commodity abstractions remain; military research has no combat effect yet. FM internal, USD display. Research expenses use existing investment ledger. Browser not tested.
