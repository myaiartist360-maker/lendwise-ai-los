# AssetsRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/assets/route.ts`
**Layer:** API

## What it does
`POST /api/assets` — a single mock backend for every in-chat asset screen. Dispatches on an `action` field and returns deterministic mock data after a small artificial delay.

## Actions
- `send-otp` / `verify-otp` — OTP gateway (demo code `123456`)
- `accept-offer` — returns an offer reference
- `submit-kyc` — validates PAN format (`ABCDE1234F`)
- `fetch-aa` — returns mock bank accounts + income summary
- `upload-doc` — returns a mock document id
- `complete-video-kyc` — returns a liveness score
- `esign` — returns a signature id
- `disburse` — returns a UTR + disbursement status

## Depends on
- (none — pure mock, `setTimeout` delays)

## Used by
- [[AssetJourney]] — every asset screen calls this via `callAssetApi`

## Design rationale
Chosen as one route with an `action` switch (rather than one route per screen) to keep the simulated-backend surface small and consistent.

## Notes
- Distinct from the older stub endpoints [[OcrRoute]] and [[OrchestratorRoute]] — this one is actually wired into the UI
