# TestConnectionRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/test-connection/route.ts`
**Layer:** API

## What it does
`POST /api/test-connection` — pings the configured LLM provider with a tiny "Say hi" prompt and reports whether the credentials/endpoint work. Powers the "Test Connection" button in settings.

## Key responsibilities
- Provider-specific health checks: Ollama, Google Gemini, OpenAI, OpenRouter, Anthropic
- 15s per-request timeout; surface provider error messages back to the UI
- Fall back to server env-var API keys when the client supplies none

## Depends on
- `fetch` — calls each provider's API directly (does not use the Vercel AI SDK / [[ChatRoute]]'s `getModel`)

## Used by
- [[SettingsPanel]] — `handleTest` calls this endpoint

## Notes
- Supports `anthropic` here, even though [[ChatRoute]]'s `getModel` does not — a connection can test "OK" but real chat would still fall through to the Google default
