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
