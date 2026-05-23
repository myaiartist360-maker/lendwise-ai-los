# BREEngine

**Type:** module
**File:** `src/lib/bre-engine.ts`
**Layer:** Domain

## What it does
The Business Rules Engine — evaluates loan eligibility against hard-coded per-product credit policies and returns a structured PASS/FAIL/WARN verdict instantly, with zero LLM dependency. It is the authoritative decision-maker in the app; the LLM only narrates its output.

## Key responsibilities
- Hold `POLICIES` table for Personal / Home / Auto loans (income, FOIR, credit-score, amount, tenure, rate thresholds, split by Salaried vs Self-Employed)
- Run 6 rules: Minimum Income, Loan Amount Range, Eligible Loan Amount, Tenure Range, FOIR, Credit Score
- Calculate EMI, total payment, total interest (`calculateEMI`)
- Derive a 0–100 eligibility score and a verdict: `APPROVED` / `REFER` / `DECLINED` / `INCOMPLETE`
- Produce `summaryLines` — structured bullets for the LLM narrative

## Verdict logic
Any FAIL → `DECLINED`. Else any WARN → `REFER`. Else ≥3 PASS → `APPROVED`. Else `INCOMPLETE`. High credit score (≥ `autoApproveMinScore`) adds a +10 score bonus.

## Depends on
- [[LoanParser]] — consumes the `ParsedLoanData` type as input

## Used by
- [[ChatRoute]] — calls `evaluateLoanApplication` in `parse` mode; passes `summaryLines` into `narrate` mode
- [[BRECard]] — renders the `BREResult` (rules, score, EMI, verdict) in chat

## Design rationale
Header comment: policies "mirror the .md policy files" but are loaded from code. So the [[PolicyManager]] markdown files and the engine's `POLICIES` constant are two **separate** sources of truth — editing a policy `.md` does NOT change BRE behaviour.

## Notes
- Possible bug: `maxAmt = isSEP ? policy.maxAmountSalaried : policy.maxAmountSEP` — the Salaried/SEP branches look swapped vs. every other `isSEP` ternary in the function
- Credit Score rule is skipped entirely when `creditScore` is undefined
- This is the engine the [[AdminDashboard]] card labels "12 Active BRE Conditions" (the real count is 6 rules)
