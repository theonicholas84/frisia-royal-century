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
