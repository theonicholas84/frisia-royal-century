# Data Dictionary

date {year, month}; turn; country; capital; monarch {name, dynasty, born}; population (persons); currency; fmPerUsd;
annualGdp, treasury, debt (FM); unemployment, inflation (%); stability, approval (0-100);
cashFlow {revenue, expenditure} (FM per month); decisions {id: {choice, date}}; history [{date, treasury, revenue, expenditure}].
Save record: {version, savedAt, state}.

## 0.2.0
See PROJECT_STATE.md for implemented industrial pilot, assumptions and limitations. Next: imports, demand and population consumption, then construction and logistics.

Urban state: cities (id, name, region, population, services capacities), queue (id, kind, remaining months).

## 0.3.0
economy.policy (decimal incomeTax/businessTax/spending multiplier/interest annual), otherOutput (monthly FM residual), baseServices, baseEmployment, priceHistory (12 monthly indices), pending (FM investment/freight/imports/exports/borrowed/repaid), last (monthly macro report), priceIndex (1946=100), realMonthly (constant-price FM). history[].macro contains closed monthly report. annualGdp is 12 times latest nominal monthly output. cashFlow excludes borrowing/principal and includes prepaid tracked transactions. market.exportBill cumulative public export receipts. All flows FM per turn unless explicitly cumulative.
