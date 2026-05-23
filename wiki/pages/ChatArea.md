# ChatArea

**Type:** component (React, client)
**File:** `src/components/chat-area.tsx`
**Layer:** API

## What it does
The conversational loan-onboarding UI — the app's primary screen. It drives the officer through guided questions, shows live workflow progress, renders the BRE eligibility card, and optionally requests an AI narrative. The largest component in the app (~526 lines).

## Key responsibilities
- Orchestrate the three [[ChatRoute]] modes: `runParseAndBRE` (parse), `narrateResult` (narrate), `askLLM` (question)
- Maintain conversation state: messages, collected `ParsedLoanData`, `WorkflowState`, current `BREResult`
- Render guided choice buttons from the next `WorkflowStep`
- Detect whether input is data vs. a question (regex heuristic) and route accordingly
- Browser speech-to-text via the Web Speech API
- Stream LLM responses chunk-by-chunk into the message list
- Drive the post-eligibility [[AssetJourney]] — render `system-asset` messages and advance via `pushAsset` / `handleAssetComplete`

## Asset journey
When [[BREEngine]] returns `APPROVED`/`REFER`, `showBRE` kicks off the [[AssetJourney]]: the Offer mini-form, then Consent, KYC, OTP, Account Aggregator, Upload, Video KYC, e-Sign, and Disbursement screens render inline in sequence.

## Sub-components
- [[BRECard]] — eligibility result card with rules, score bar, EMI, narrate button
- `VerdictBadge`, `StatusIcon`, `WorkflowProgress` — small presentational helpers

## Depends on
- [[ChatRoute]] — `POST /api/chat` for all three modes
- [[LoanParser]] — `ParsedLoanData` type
- [[BREEngine]] — `BREResult` / `RuleResult` / `RuleStatus` types
- [[WorkflowEngine]] — `WorkflowState` / `WorkflowStep` types
- [[AssetJourney]] — `ASSET_COMPONENTS`, `ASSET_JOURNEY`, `ASSET_META` for the in-chat mini-forms
- LLM settings read from `localStorage` (`llm_settings`, written by [[SettingsPanel]])

## Used by
- [[MainDashboard]] — rendered when `mode === 'chat'`

## Design rationale
Footer text: "Eligibility checked instantly by BRE · AI only used for final summary." The component deliberately separates instant deterministic feedback from slow optional LLM calls, with longer timeouts (180s) for local Ollama.

## Notes
- localStorage `llm_settings` is the only link between [[SettingsPanel]] and this component — no shared store
- The new-field acknowledgement message uses a long chain of `.replace()` calls to prettify camelCase field names
