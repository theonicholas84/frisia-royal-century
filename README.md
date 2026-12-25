# Frisia 1.3.1 · Royal Institute

Research opens an interactive map of the selected technology. Choose a field, filter by status or search across all fields for a technology, year, building or equipment model. Select a prerequisite or successor to follow that link. Track goal keeps one target in your campaign until changed or cleared. Funding remains manual. Cost estimates exclude completed and active work. Time labels show base months before bonuses.

Buildings → Show locked facilities opens research from locked tiles. Blueprint cards also link to their research. Works & deliveries combines industry, municipal services, national projects, defence facilities, cargo and military imports. Industrial register filters by province and operating state. Under capacity uses the last monthly plant report.

Deploy the extracted files to the same static project as before. Run npm test to verify the simulation and view functions.

# Frisia 1.3.0 · The Foreign Office

Open Diplomacy → Correspondence or follow the Royal Brief. Offers and domestic cases stay open for four turns. Unanswered offers reduce trust by two. The first offer arrives after February 1946. Check Foreign relations for agreement scores, trust and memories. A country can withdraw from an agreement after relations deteriorate. World Chronicle separates simulated developments from dated historical entries.

Eight partner profiles use deterministic scoring, cooldowns, treaty alignment, crises and memory. Every six months a pair of foreign governments reviews ties. Strong trading connections can improve access to other partners. These are fictional scenario rules. No external AI service or API key is required. Existing 1.2 saves initialize the new fields on the next turn.

Run npm test for the engine and rendering checks. Deploy the extracted files as a static site.

# Frisia 1.2.0 · Frontiers

Province cards show used and reserved building slots. Starting limits are Ostfriesland 14, Oldenburg 16, Emsland 13, Bentheim 9 and Osnabrück 14. Expand up to four times per province. Every ten finished technologies add a slot nationwide. Each new city service project consumes one site. Pre-existing service coverage and national projects are exempt. Legacy defence factories count toward Oldenburg. Over-cap saves retain buildings.

Open ♢ for the latest 60 unread reports. Select a report to visit the relevant panel.

Military → Blueprints → Design Bureau. Research a model prerequisite and finish its blueprint. Choose size, role and designation. A matching defence factory builds the selected pattern. Values are fictional ratings. Production totals include variants under their base model. Coverage affects units in proportion to national stock.

Diplomacy → Security Council. Six-month crises can occur every two years. Use allies, deployments or talks. The three military sectors remain abstract. No change of national borders.

# Frisia 1.1 · Crown & Command

Economy → Banking & investment sets private lending terms. Private businesses are modelled in aggregate until acquired. Industry manages public holdings. Build additional public facilities through Buildings.

Military → Formations → Raise. Assign a sector and Hold or Advance, then pass two months. Open High Command to begin a fictional exercise or campaign. Sector control is abstract and does not redraw borders. Equipment comes from the national stock, including imports and licensed production. Staff XP unlocks changes of doctrine.

Run npm test with Node. Deploy the extracted contents as a static site. Back up previous campaign data before replacing an existing deployment.

## Earlier versions

# Frisia Royal Century · UI v6 / RC4

Buka index.html melalui server statis. Klik provinsi atau kota untuk membuka kartu wilayah. Klik area kosong pada peta untuk menutupnya. Buildings menampilkan opsi yang sudah diteliti secara default. Batas wilayah merupakan ilustrasi untuk permainan.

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

## v0.8.0 Defence prototype
Three dedicated pages: Armed Forces, Defence Industry and Foreign Procurement. Fictional equipment stock targets, monthly depletion, construction and delayed procurement. All prices and production quantities are abstract game balance values. Factory operating costs use the existing freight ledger as a temporary non-construction expense category. No combat, force formations, provincial defence factory placement, material inputs or individual weapon models yet. Existing saves initialize defence state on demand.

## v0.9.0
Royal household, historical house directory, manpower, academies and historical equipment reference catalogue. Model names are informational; procurement remains abstract. Family events are simplified and deterministic; no dynamic foreign economy, civilian labour feedback or model-specific inventory yet.

## v0.9.1
Demographic growth, civilian workforce adjustment, development points (score only), monthly Gazette, seven edicts, technology construction bonuses, abstract defence surplus exports. Export market has no bilateral counterparties. Construction bonuses apply to new projects and round up to whole months. Demographics are aggregate estimates; no age cohorts or migration between cities. Gazette is condition-based reporting, not interactive event choices. Browser and IndexedDB migration not tested. Edict costs use freight ledger; construction GDP estimates still use base blueprints. Existing FM internal accounting retained.
v0.9.2: abstract model blueprint projects, collection milestones and illustrative foreign GDP projections. No model-level operational inventory or bilateral licensing yet.

## v0.9.3
Ten national projects spend development points and cash, with era and research gates. Permanent modifiers affect freight, industry, research or mortality. Three recurring decision templates, one pending at a time. Project and event expenses use existing investment/freight ledger; no separate project GDP contribution. Browser not tested.

## v0.9.4
National household stock allocation, state enterprise naming and facility register, model designations for owned blueprints, 23 additional era-gated technologies and 13 additional historical catalogue identities, responsive ministry layout. Enterprise grouping uses existing facility recipe ownership; no separate corporate balance sheets. Model milestones remain abstract. 47 engine tests passed; browser not tested.

## v0.9.5
Expanded technology and facility catalogues, administrative tax and operating modifiers, dedicated province and city views, bounded productivity bonuses. Regional GDP and employment are population-share estimates, not independent regional accounts. New urban services have capacity counters; not all affect the simulation yet. Existing enterprise ownership remains unchanged. Browser visual testing pending.

## v0.9.6 — Corporate Finance & Military Modernization
Extract into the repository root. No build required. Run npm test.
Industry shows monthly estimated results at transfer prices. Costs include inputs, 65% of positive value added for wages, fixed overhead and estimated business tax. The macro budget already includes business tax. Only dividends credit the treasury. The default payout is 25% of current profit after prior losses. Retained earnings are accounting balances.
Arsenal & Showcase tracks actual deliveries and funded output. Imports use the existing abstract category price and supplier rules, without historical supplier restrictions. Unclassified reserves are consumed or exported first, then older models. Production selects one model per category across all enabled factories. Legacy milestones do not grant extra stock. Existing saves initialize the additional fields during play.

## v0.9.7 — Natural Resources & Industrial Expansion
Finite fictional deposits, technology-gated North Sea survey, automatic domestic industrial freight, optional civilian surplus trade, six additional facilities and three technologies. No independent rail network or gas commodity yet.

## 0.9.8 — Grand Strategy Interface
Six ministry categories, contextual footer, fictional flag royal menu, floating province/city inspector, cartographic styling. All previous actions retained. Geographic vectors remain approximate; no new economic balancing or browser verification in this release.

## 0.9.9 — Map Modes
Contextual map toolbar, regional thematic shading and legends. Economy uses active facilities; infrastructure uses aggregate service capacity; trade uses recorded regional freight. Military has no regional deployment data. Existing approximate map geometry and economic model retained. 60 automated tests pass; browser and long-run balancing not verified.

## 1.0.0 RC1
Map outliner, royal profile with original SVG illustration, grouped enterprise and facility registers, larger typography. Mobile outliner hidden. No external photos.

### RC2
Compact regional inspectors, direct construction tiles, transparent circular footer icons and top-bar dispatch/save/advance shortcuts. Eight local original SVG category illustrations (not photographs). Existing simulation unchanged. Browser visual testing pending.

## UI v5 • RC3
Based on the uploaded UI v4. Serve the extracted root over HTTP. No build step. Run npm test.
Buildings → Logistics shows national coverage, factory shortages and automatic orders. Each month factories reserve local inputs before sharing surplus. Freight benefits from completed transport projects. Market-listed shortages use a shared monthly import budget (1% of available cash, maximum USD 300,000). Backup imports default on, including existing saves. Disable under Supply policy. Surplus exports are a separate optional setting. Manual shipment and production recipes remain accessible here.
Construction uses local materials then domestic warehouses, independently of monthly factory capacity. The confirmation includes freight. A national shortage still blocks the project.
All 80 WebP scenes are AI-generated game illustrations. They depict fictional reconstructions and are not historical evidence. No archival photos were copied. See assets/scenes.json for the mapping.
