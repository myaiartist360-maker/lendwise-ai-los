# ChatRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/chat/route.ts`
**Layer:** API

## What it does
The core backend endpoint (`POST /api/chat`). A single route with three behavioural modes selected by the request `mode` field. It is the bridge between the chat UI and the domain engines, and the only place the LLM is invoked for loan flows.

## The three modes
- **`parse`** — runs [[LoanParser]] + [[WorkflowEngine]] + [[BREEngine]], returns structured JSON. **No LLM at all.** BRE runs when workflow complete or ≥4 fields collected.
- **`narrate`** — single LLM call that turns a finished `BREResult.summaryLines` into a 3–5 sentence officer summary. ~150-token prompt, 256 output cap.
- **`question`** — free-form LLM chat for officer questions outside the guided flow, with collected loan data injected as context.

## Key responsibilities
- `getModel(provider, model, apiKey, baseUrl)` — factory for Google / Ollama / OpenAI / OpenRouter via the Vercel AI SDK
- Stream LLM text responses (`toTextStreamResponse`)
- Keep the deterministic `parse` path entirely LLM-free

## Depends on
- [[LoanParser]] — `parseLoanInput`, `mergeParseData`
- [[BREEngine]] — `evaluateLoanApplication`
- [[WorkflowEngine]] — `getWorkflowState`
- `ai` / `@ai-sdk/google` / `@ai-sdk/openai` — model SDKs

## Used by
- [[ChatArea]] — calls all three modes (`runParseAndBRE`, `narrateResult`, `askLLM`)

## Design rationale
The mode split is deliberate: eligibility decisions are deterministic and instant (`parse`), and the LLM is used only for human-friendly prose. The big comment banners reinforce "no LLM used at all in this path."

## Notes
- `getModel` lists an `openrouter` and `openai` branch but `anthropic` is offered in [[SettingsPanel]] yet has no branch here — it falls through to the Google default
- `apiKey` / `baseUrl` come from the client (localStorage), so LLM creds are user-supplied per request
