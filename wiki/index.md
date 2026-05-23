# Wiki Index

> Last updated: 2026-05-19 · 27 pages · ingested from los-app (LendWise AI LOS)

## By layer

### Auth
- [[Middleware]] — Next.js edge middleware; refreshes Supabase session per request
- [[SupabaseMiddleware]] — `updateSession` cookie-bound server client
- [[SupabaseServerClient]] — Supabase client factory for server components/actions
- [[SupabaseBrowserClient]] — Supabase client factory for client components
- [[LoginPage]] — email/password login screen
- [[LoginActions]] — `login` / `signup` server actions

### API
- [[ChatRoute]] — 3-mode chat endpoint (parse / narrate / question); the backend hub
- [[PoliciesRoute]] — CRUD for credit-policy markdown files
- [[AssetsRoute]] — mock backend for the in-chat asset screens
- [[OcrRoute]] — stub document-OCR endpoint (mock data)
- [[OrchestratorRoute]] — stub end-to-end decisioning endpoint (mock data)
- [[TestConnectionRoute]] — LLM provider connectivity test

### Domain
- [[LoanParser]] — regex extraction of loan fields; the `ParsedLoanData` contract
- [[BREEngine]] — Business Rules Engine; instant eligibility verdict
- [[WorkflowEngine]] — guided-onboarding state machine
- [[AssetJourney]] — the 9 in-chat mini-form screens + the post-eligibility journey

### UI
- [[HomePage]] — root route, auth gate
- [[MainDashboard]] — authenticated app shell, mode router
- [[AppSidebar]] — navigation rail, theme, logout
- [[ChatArea]] — conversational onboarding UI (primary screen)
- [[BRECard]] — eligibility-result card
- [[StructuredForm]] — classic fielded application form
- [[MyApplications]] — user's saved applications list
- [[PolicyManager]] — credit-policy file browser/editor
- [[AdminDashboard]] — `/admin` configuration overview

### Config
- [[RootLayout]] — Next.js layout, fonts, theme provider
- [[SetupWizard]] — tabbed setup screen (AI models, products, connectors, branding)
- [[SettingsPanel]] — LLM provider/model/key configuration (AI Models tab of [[SetupWizard]])

## Sources
| File | Wiki pages |
|------|-----------|
| `src/lib/loan-parser.ts` | [[LoanParser]] |
| `src/lib/bre-engine.ts` | [[BREEngine]] |
| `src/lib/workflow-engine.ts` | [[WorkflowEngine]] |
| `src/app/api/chat/route.ts` | [[ChatRoute]] |
| `src/app/api/policies/route.ts` | [[PoliciesRoute]] |
| `src/app/api/ocr/route.ts` | [[OcrRoute]] |
| `src/app/api/orchestrator/route.ts` | [[OrchestratorRoute]] |
| `src/app/api/test-connection/route.ts` | [[TestConnectionRoute]] |
| `src/components/chat-area.tsx` | [[ChatArea]], [[BRECard]] |
| `src/components/main-dashboard.tsx` | [[MainDashboard]] |
| `src/components/sidebar.tsx` | [[AppSidebar]] |
| `src/components/structured-form.tsx` | [[StructuredForm]] |
| `src/components/my-applications.tsx` | [[MyApplications]] |
| `src/components/policy-manager.tsx` | [[PolicyManager]] |
| `src/components/settings-panel.tsx` | [[SettingsPanel]] |
| `src/components/setup-wizard.tsx` | [[SetupWizard]] |
| `src/lib/asset-registry.ts` + `src/components/assets/*` | [[AssetJourney]] |
| `src/app/api/assets/route.ts` | [[AssetsRoute]] |
| `src/app/page.tsx` | [[HomePage]] |
| `src/app/layout.tsx` | [[RootLayout]] |
| `src/app/admin/page.tsx` | [[AdminDashboard]] |
| `src/app/login/page.tsx` | [[LoginPage]] |
| `src/app/login/actions.ts` | [[LoginActions]] |
| `src/middleware.ts` | [[Middleware]] |
| `src/utils/supabase/middleware.ts` | [[SupabaseMiddleware]] |
| `src/utils/supabase/server.ts` | [[SupabaseServerClient]] |
| `src/utils/supabase/client.ts` | [[SupabaseBrowserClient]] |
