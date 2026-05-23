# OcrRoute

**Type:** module (Next.js API route)
**File:** `src/app/api/ocr/route.ts`
**Layer:** API

## What it does
`POST /api/ocr` — intended to accept a document upload, run OCR, and map raw fields to application fields. Currently a **stub**: it returns a hard-coded mock response (Jane Smith, Driver License, 0.94 confidence).

## Key responsibilities
- Placeholder for document OCR (real version would use Supabase Storage + Google Vision / AWS Textract via an Edge Function)
- Return `mappedFields` shaped for the application form

## Depends on
- (none — returns static mock data)

## Used by
- (no caller found in the codebase — endpoint is not yet wired into any UI)

## Notes
- Entirely simulated; comments describe the intended real implementation
- The [[AdminDashboard]] "OCR Mappings" card (8 document types) refers to this unbuilt feature
