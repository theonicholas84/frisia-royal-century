# Architecture

js/data: static content and temporary map vectors.
js/engine: pure simulation; turn = ordered steps.
js/save: IndexedDB, one slot, schema 1.
js/ui: rendering and input.
js/main.js: original menu dialogs.

## 0.2.0
See PROJECT_STATE.md for implemented industrial pilot, assumptions and limitations. Next: imports, demand and population consumption, then construction and logistics.

Urban engine: js/engine/urban.js, integrated into monthly turn.
