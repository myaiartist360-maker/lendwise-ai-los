# LoanParser

**Type:** module
**File:** `src/lib/loan-parser.ts`
**Layer:** Domain

## What it does
Extracts structured loan-application fields from free-text using regex and keyword matching — zero LLM dependency. Handles both natural-language input ("Om Mishra, salary ₹50,000, personal loan ₹1 lakh") and structured answers. Without it, the system could not turn officer chat into machine-readable data.

## Key responsibilities
- Parse loan product, employment type, mobile, email, amount, tenure, income, EMI, credit score, age, purpose, and customer name from raw text
- Derive `annualIncome` from `monthlyIncome` (and vice versa for self-employed)
- Merge incrementally collected data without overwriting known values (`mergeParseData`)
- Report which required fields remain (`getMissingFields`)

## Exports
- `ParsedLoanData` — the canonical loan-data shape used across the whole app
- `parseLoanInput(text)` — main extractor
- `mergeParseData(existing, incoming)` — newer non-empty values win
- `getMissingFields(data)` — 7 required fields checklist

## Depends on
- (none — pure regex, no imports)

## Used by
- [[ChatRoute]] — calls `parseLoanInput` + `mergeParseData` in `parse` mode
- [[BREEngine]] — consumes `ParsedLoanData` as evaluation input
- [[WorkflowEngine]] — calls `getMissingFields`; types steps against `ParsedLoanData`

## Design rationale
File header states "Zero LLM dependency" — parsing is deterministic and instant so eligibility never waits on an AI call.

## Notes
- `loanAmount` parsing tries "X lakh" → keyword-adjacent number → ₹/Rs prefix, in that order
- `maxAmt` in [[BREEngine]] uses parser-derived data; amount regexes are heuristic and can mis-capture
- Name extraction is last-resort and fragile — relies on capitalization and a `SKIP_WORDS` denylist
