# StructuredForm

**Type:** component (React, client)
**File:** `src/components/structured-form.tsx`
**Layer:** API

## What it does
"Classic Form Mode" — a traditional fielded loan-application form (name, loan type, amount, purpose, employment, income) as an alternative to the chat flow. Saves a row directly to Supabase.

## Key responsibilities
- Local form state for 7 fields
- On save: look up the `products` row by name, insert a `loan_applications` row with status `SUBMITTED`
- Toast feedback on success/error

## Depends on
- [[SupabaseBrowserClient]] — `createClient` for auth + DB writes
- `use-toast` hook — notifications

## Used by
- [[MainDashboard]] — rendered when `mode === 'form'`

## Notes
- Does NOT run [[LoanParser]] or [[BREEngine]] — this path bypasses eligibility checking entirely
- Hard-coded fallback `product_id` (`a50e97ab-...`) if the product lookup fails — couples the code to a specific seed row
- Form fields here (firstName/lastName/annualIncome) differ from [[LoanParser]]'s `ParsedLoanData` shape — the two data models are not unified
