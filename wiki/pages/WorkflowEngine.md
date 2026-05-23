# WorkflowEngine

**Type:** module
**File:** `src/lib/workflow-engine.ts`
**Layer:** Domain

## What it does
A state machine that drives the guided loan-onboarding conversation — zero LLM dependency. It defines the ordered list of questions, figures out which step comes next given partial data, and computes completion progress. Without it the chat would not know what to ask.

## Key responsibilities
- Define `WORKFLOW_STEPS` — 7 ordered steps (product, name, mobile, employment, income, amount, tenure)
- `getWorkflowState(data)` — finds the next unanswered step (smart-skip already-filled fields), progress %, completion flag
- `parseStepAnswer(step, answer)` — coerce a raw answer to a typed field value (e.g. "24 months" → 24, lakh shorthand)
- `formatCollectedSummary(data)` — render collected data as a markdown table

## Depends on
- [[LoanParser]] — imports `ParsedLoanData` type and `getMissingFields`

## Used by
- [[ChatRoute]] — calls `getWorkflowState` in `parse` mode to decide the next question
- [[ChatArea]] — consumes `WorkflowState` / `WorkflowStep` types to render progress bar and choice buttons

## Design rationale
Header: "Zero LLM dependency." Guided questions are deterministic so onboarding is free and instant; the LLM is reserved for the final summary only.

## Notes
- `parseStepAnswer` and `formatCollectedSummary` are exported but **not referenced** anywhere — the chat client re-parses through [[ChatRoute]] instead. Likely dead code.
- `creditScore` is a `parseStepAnswer` case but is not one of the 7 `WORKFLOW_STEPS`
