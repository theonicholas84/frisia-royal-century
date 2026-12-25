// Ledger is independent of the macro engine; older states can collect transactions
// before macro state is initialized at the next turn.
export const emptyLedger=()=>({investment:0,freight:0,imports:0,exports:0,borrowed:0,repaid:0});
export function recordCash(s,key,amount){if(!s.economy)return {...s,legacyPending:{...emptyLedger(),...s.legacyPending,[key]:(s.legacyPending?.[key]||0)+amount}};return {...s,economy:{...s.economy,pending:{...s.economy.pending,[key]:s.economy.pending[key]+amount}}};}
