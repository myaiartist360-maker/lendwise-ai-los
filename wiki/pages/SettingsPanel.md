# SettingsPanel

**Type:** component (React, client)
**File:** `src/components/settings-panel.tsx`
**Layer:** Config

## What it does
"Settings" mode — lets the user pick an LLM provider, model, and API key / Ollama URL, test the connection, and persist the choice. This config drives every LLM call in the app.

## Key responsibilities
- `PROVIDERS` catalog: Google, OpenAI, OpenRouter, Anthropic, Ollama — each with model lists
- Persist settings to `localStorage` under `llm_settings`
- Test the connection via [[TestConnectionRoute]]

## Depends on
- [[TestConnectionRoute]] — `POST /api/test-connection`
- `localStorage` — the only persistence layer

## Used by
- [[MainDashboard]] — rendered when `mode === 'settings'`
- [[ChatArea]] — reads the `llm_settings` this panel writes (indirect, via localStorage)

## Notes
- Anthropic is offered as a provider but [[ChatRoute]]'s `getModel` has no Anthropic branch — selecting it would silently fall back to Google for actual chat
- Settings are per-browser (localStorage), not per-account; no server-side persistence
