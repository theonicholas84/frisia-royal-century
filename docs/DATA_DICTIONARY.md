# Data Dictionary

date {year, month}; turn; country; capital; monarch {name, dynasty, born}; population (persons); currency; fmPerUsd;
annualGdp, treasury, debt (FM); unemployment, inflation (%); stability, approval (0-100);
cashFlow {revenue, expenditure} (FM per month); decisions {id: {choice, date}}; history [{date, treasury, revenue, expenditure}].
Save record: {version, savedAt, state}.

## 0.2.0
See PROJECT_STATE.md for implemented industrial pilot, assumptions and limitations. Next: imports, demand and population consumption, then construction and logistics.

Urban state: cities (id, name, region, population, services capacities), queue (id, kind, remaining months).
