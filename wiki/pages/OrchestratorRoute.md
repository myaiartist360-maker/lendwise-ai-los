# OrchestratorRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/orchestrator/route.ts`
**Layer:** API

## What it does
`POST /api/orchestrator` — intended to run the full decisioning workflow: BRE execution, external API orchestration (credit bureau, KYC, AML), and final state persistence. Currently a **stub** returning hard-coded mock results.

## Key responsibilities
- Placeholder for end-to-end loan decisioning after data collection
- Mock a BRE pass, three external connector calls (Equifax, KYC, AML), and an `APPROVED` final decision

## Depends on
- (none — returns static mock data)

## Used by
- (no caller found in the codebase — endpoint is not yet wired into any UI)

## Notes
- Entirely simulated. Note the real eligibility engine that *is* implemented lives in [[BREEngine]] and runs through [[ChatRoute]], not here
- Represents the intended "API Connectors" feature surfaced on the [[AdminDashboard]]
