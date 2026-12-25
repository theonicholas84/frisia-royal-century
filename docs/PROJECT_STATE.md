# Project State: 0.1.0 Royal Office

## Implemented
Original menu; map screen with 5 provinces, 10 cities, rivers, hover, tooltips, zoom/pan; contextual panels; 3 dispatches; monthly turns; IndexedDB save/continue.

## Tested
- `npm test`: 5/5 engine and save-validation tests pass.
- Chromium smoke test at 1366x768 and 390x800: new campaign, end month, province selection by keyboard, decision, save & exit, continue. No page errors.

## Not tested
Visual review, mouse/touch province selection, drag and pinch, overwrite dialog, corrupted save in browser, real devices, Safari/Firefox.

## Temporary assumptions
Approximate map vectors; 18% revenue and spending; unnamed cabinet; one save slot.

## Limitations and pending
Reference image not received. Royal Office is a text panel without an illustrated scene. Mobile panel closes with the Map button. National borders are only the province outlines. No autosave after the campaign starts.

## 0.2.0 Industrial Foundations
Added 25 goods, 15 fixed facilities, provincial stocks, monthly input-limited production, national electricity pool, manual domestic transfers and suspend/resume controls. Existing schema-1 saves initialize industry on load. Atlas colors and schematic rail lines added; boundaries remain approximate. All quantities and company assignments are fictional balancing assumptions. No construction, imports, household consumption, prices, corporate finances or GDP linkage yet. Opening stocks of imported inputs are finite; shortages are expected. Manual transfers are instantaneous and free. Electricity expires each turn. Non-electric output enters stock at month end. Browser interaction not independently tested for this release.

## 0.2.1
Market consumption after production, six household needs, bounded scarcity prices, public imports paid from treasury. Opening shares and demand rates fictional; no private household budgets, exports or GDP linkage yet. Natural Earth low-resolution modern country outlines (public domain) are backdrop only; fictional provincial polygons remain approximate. No historical occupation boundaries. Menu restyled; browser interaction not independently tested. Legacy saves initialize market on load.

## Current milestone 0.2.2
Construction and freight state is additive (`works`), initialized for old saves. Plant instance IDs are distinct from recipe IDs. Construction and deliveries resolve after production and household consumption, so their output/input becomes usable next turn. Costs and durations are provisional. Navigation uses expandable categories and disabled future sections. Next: urban development, route capacity and national economic accounting. Browser verification pending.

## 0.2.3 Urban Development
Compact expandable ministry rail, accordion navigation, clickable cities, five public service capacity categories and funded construction queues. City populations are provisional allocations of 55% of regional population, not additional residents. Capacity coverage is a simplified proxy; population growth, employment, service operating costs and migration are not yet modeled. Legacy saves initialize urban data on load. 17 Node tests passed; browser interaction not independently tested.

## Current milestone 0.3.0 — National Economy
Implemented:
- Monthly production value added (output minus intermediate inputs), nominal and constant-price GDP run rates, GDP per capita.
- Explicit constant residual GDP/employment baseline: the existing 15 pilot facilities are NOT scaled to pretend they represent the entire national economy.
- Fiscal controls for household/business tax and ordinary spending; interest, voluntary bond issuance/principal repayment, automatic emergency borrowing. Prepaid project/import/freight transactions are reconciled in a per-turn cash ledger without charging twice.
- Public export transactions at 90% of current import quotes; trade balance for tracked public transactions only.
- Labour and welfare estimates, fixed-basket household CPI, rolling 12-month inflation (synthetic pre-campaign observations based on opening inflation), fixed-wage purchasing-power proxy.
- Construction activity and completed public services contribute estimated value added and jobs. Economy is processed before end-of-month delivery/completion; new facilities affect next turn.
- Economic history charts, additional Economy submenus, compact map-first sidebar by default, autosave after End Month.
- Additive legacy migration via ensureEconomy; same IndexedDB schema 1.

Known limitations:
All macro rates/quantities are fictional balancing parameters. Annual GDP shown is monthly annualized run rate, not trailing-year GDP. Unmodeled sectors and residual workforce held constant. Tax bases are GDP wage/profit proxies (65/35), not actual household or company accounts. Only tracked public trade included; no private transactions, taxes on actual company profits, wage market, trade partners, monetary policy or demographic growth. Supply scaling is still pilot-sized; CPI may move sharply and existing basic needs quantities are not calibrated. Public operations use fixed rate; voluntary debt ceiling 150% GDP excludes emergency borrowing; no default model. Existing approximate geography unchanged.

Testing: 22/22 Node automated tests passed, syntax checked. Includes 120 monthly turns, cash-flow reconciliation, legacy initialization, fiscal response, industry shutdown, emergency financing and earlier regression tests. Browser smoke test attempted but Chromium binary unavailable; actual UI/layout and IndexedDB upgrade interaction still require deployment testing.

## Current release v0.5.0
Royal Council and fixed USD presentation implemented. Internal FM save units unchanged. Next: Diplomacy.

## v0.6.0
Eight bilateral partners; trade quotes, embargoes, aid and diplomatic costs integrated with public cash ledger. Historical timeline anchors, not dynamic foreign AI. Research and defence flags reserved for later releases. Next: technology and research. Browser testing outstanding.

## 0.7.0
Research state is additive; old saves initialize empty research. 15 initial plants remain unchanged, 14 advanced recipes append IDs. Research expenses recorded as investment cash flow, not construction value added. New facilities use existing commodity proxies and provisional jobs/costs; no distinct semiconductor or battery commodities. One research slot. Dedicated pages use shared panel renderer and preserve map zoom. Browser and IndexedDB migration not tested.

## v0.9.1
Development systems implemented; see README.

## v0.9.3
National projects and royal decisions implemented; browser testing pending.
