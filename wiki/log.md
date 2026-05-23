# Wiki Log

## 2026-05-19 edit | In-chat asset screens + Setup wizard

- New: `src/lib/asset-registry.ts`, `src/components/assets/*` (9 screens + shared card + index), `src/app/api/assets/route.ts`, `src/components/setup-wizard.tsx`
- New wiki pages: [[AssetJourney]], [[AssetsRoute]], [[SetupWizard]]
- Modified: [[ChatArea]] now renders `system-asset` messages and drives the post-eligibility journey; [[MainDashboard]] + [[AppSidebar]] replaced the "Settings" mode with "Setup".
- The post-BRE journey (offer → consent → kyc → otp → AA → upload → video-kyc → esign → disbursement) is mock-backed end-to-end.
- Build verified: `next build` succeeds, `/api/assets` route registered.

## 2026-05-19 ingest | Initial build

- Source: los-app repository (LendWise AI — Loan Origination System)
- Files read: 24 source files (all non-trivial `.ts`/`.tsx` under `src/`); skipped `src/components/ui/*` (thin Radix wrappers), fonts, config files
- Pages written: 24
- Layers identified: Auth, API, Domain, UI, Config
- Notes:
  - All source files read in full — no skimming.
  - Credit-policy `.md` files under `public/policies/` are read by [[PoliciesRoute]] but NOT consumed by [[BREEngine]] — flagged on both pages.
  - [[OcrRoute]] and [[OrchestratorRoute]] are stubs returning mock data — no callers found.
  - [[WorkflowEngine]]'s `parseStepAnswer` / `formatCollectedSummary` exports appear unused (dead code) — inferred from grep, marked on the page.
  - Possible bug noted in [[BREEngine]]: `maxAmt` Salaried/SEP ternary branches look swapped.
  - No automated tests in the repo (only a `test-login.js` script at root).
