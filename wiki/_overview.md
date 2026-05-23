# Architecture Overview

## What this system does
LendWise AI ("LOS Assistant") is a chatbot-first Loan Origination System for bank loan officers. An officer onboards a customer's loan application by chatting in natural language; the app parses the text, walks a guided question workflow, and evaluates eligibility against credit policies — instantly and deterministically. A large language model is used only at the edges: an optional human-friendly summary of the decision, and free-form Q&A.

The defining design choice is the separation of deterministic logic from AI. Parsing, the workflow state machine, and the Business Rules Engine all run with zero LLM dependency, so the eligibility verdict is instant and reproducible. The LLM is a presentation layer, not a decision-maker.

## Layer map
| Layer | Components | Role |
|-------|-----------|------|
| Auth | [[Middleware]], [[SupabaseMiddleware]], [[SupabaseServerClient]], [[SupabaseBrowserClient]], [[LoginPage]], [[LoginActions]] | Identity, sessions, route protection |
| API | [[ChatRoute]], [[PoliciesRoute]], [[OcrRoute]], [[OrchestratorRoute]], [[TestConnectionRoute]] | HTTP endpoints / backend logic |
| Domain | [[LoanParser]], [[BREEngine]], [[WorkflowEngine]] | Core loan logic — zero-LLM |
| UI | [[HomePage]], [[MainDashboard]], [[AppSidebar]], [[ChatArea]], [[BRECard]], [[StructuredForm]], [[MyApplications]], [[PolicyManager]], [[AdminDashboard]] | Screens and panels |
| Config | [[RootLayout]], [[SettingsPanel]] | App shell, LLM provider config |

## God nodes
Highest-connectivity components — everything flows through these:
- [[ChatRoute]] — the hub: consumes all three domain engines and serves all three chat modes
- [[LoanParser]] — its `ParsedLoanData` type is the shared data contract for [[BREEngine]], [[WorkflowEngine]], [[ChatArea]]
- [[ChatArea]] — orchestrates every chat-side call and renders [[BRECard]]
- [[MainDashboard]] — routes to all five UI panels

## Surprising connections
- **The credit policy `.md` files are decorative.** [[PolicyManager]] edits files via [[PoliciesRoute]], but [[BREEngine]] hard-codes its own `POLICIES` table. Editing a policy document changes nothing in decisioning.
- **Two parallel application paths.** [[ChatArea]] runs the full parse + BRE flow but never persists; [[StructuredForm]] persists to Supabase but skips parsing and BRE entirely. [[MyApplications]] only shows the latter.
- **Two stubbed endpoints.** [[OcrRoute]] and [[OrchestratorRoute]] return hard-coded mock data — no real integration.
- **LLM provider mismatch.** [[SettingsPanel]] and [[TestConnectionRoute]] both support Anthropic, but [[ChatRoute]]'s `getModel` has no Anthropic branch — it silently falls back to Google.
- **localStorage as the only bridge.** [[SettingsPanel]] → [[ChatArea]] share LLM config purely through `localStorage`, with no shared store.

## Main data flow
What happens when an officer types "Om Mishra, mobile 9382382330, salary ₹50,000, personal loan ₹1 lakh, 24 months, salaried":
1. [[ChatArea]] `handleSubmit` POSTs the text to [[ChatRoute]] in `mode: 'parse'`.
2. [[ChatRoute]] calls [[LoanParser]] `parseLoanInput` → extracts fields, `mergeParseData` merges with prior data.
3. [[WorkflowEngine]] `getWorkflowState` computes progress and the next missing question.
4. If complete (or ≥4 fields), [[BREEngine]] `evaluateLoanApplication` runs 6 rules → `BREResult` with verdict + score + EMI.
5. [[ChatRoute]] returns structured JSON — **no LLM touched**.
6. [[ChatArea]] renders [[BRECard]] with the verdict, or asks the next guided question.
7. Optionally the officer clicks "Generate AI Summary" → [[ChatRoute]] `mode: 'narrate'` makes one short LLM call over `summaryLines`.

## Suggested questions
1. If a bank wants to change the minimum credit score for Home Loans, which file must actually be edited — and why is [[PolicyManager]] the wrong place?
2. A chat-onboarded loan never appears in [[MyApplications]]. Trace why, and what would need to wire the two application paths together.
3. In [[BREEngine]], is the `maxAmt` Salaried/SEP branch a real bug? Trace how it flows into the "Loan Amount Range" rule.
4. A user selects Anthropic in [[SettingsPanel]], tests it successfully, then chats — which model actually answers, and where does the divergence happen?
5. How is authentication enforced, and what is the consequence of the commented-out role check in [[AdminDashboard]]?
