# AssetJourney

**Type:** concept / module
**File:** `src/lib/asset-registry.ts` + `src/components/assets/*`
**Layer:** Domain

## What it does
The "asset screens" system — a set of nine interactive mini-forms rendered inline inside the chat to collect the inputs a real loan application needs after eligibility is confirmed. The registry defines a fixed ordered journey; each screen is a self-contained card that collects input, calls a mock backend, and signals completion.

## The journey
`ASSET_JOURNEY` runs in order: offer → consent → kyc → otp → account-aggregator → file-upload → video-kyc → esign → disbursement. The journey starts automatically when [[BREEngine]] returns an `APPROVED` or `REFER` verdict.

## Key parts
- `asset-registry.ts` — `AssetScreenId`, `AssetScreenProps`, `AssetContext`, `ASSET_JOURNEY`, `ASSET_META`, `callAssetApi` helper
- `src/components/assets/` — nine screen components + `asset-card.tsx` (shared shell) + `index.tsx` (`ASSET_COMPONENTS` map, `AssetCompletedBadge`)

## Screen contract
Every screen receives `{ context, onComplete }`. `context` carries `loanData`, `bre`, and prior `results`. Calling `onComplete(result)` advances the journey.

## Depends on
- [[AssetsRoute]] — mock backend (`callAssetApi` → `POST /api/assets`)
- [[BREEngine]] — `context.bre` feeds the Offer and e-Sign screens
- [[LoanParser]] — `context.loanData` is `ParsedLoanData`

## Used by
- [[ChatArea]] — renders screens as `system-asset` messages and drives the journey via `pushAsset` / `handleAssetComplete`

## Design rationale
Chat alone cannot capture OTPs, files, or signatures. Embedding structured mini-forms keeps the conversational flow while collecting hard inputs. The journey is deterministic (a fixed array), mirroring the zero-LLM philosophy of [[WorkflowEngine]] and [[BREEngine]].

## Notes
- Backends are simulated — see [[AssetsRoute]]. Demo OTP is `123456`; KYC PAN must match `ABCDE1234F` format.
- Declining the Offer screen ends the journey early; all other screens advance linearly.
- Completed screens are replaced in-chat by a compact `AssetCompletedBadge`.
