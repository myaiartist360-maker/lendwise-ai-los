# MyApplications

**Type:** component (React, client)
**File:** `src/components/my-applications.tsx`
**Layer:** API

## What it does
"My Applications" mode — lists the logged-in user's saved loan applications from Supabase, with status badges and a refresh button.

## Key responsibilities
- Query `loan_applications` (joined to `products`) filtered by `user_id`, newest first
- Render status badges (DRAFT / SUBMITTED / IN_REVIEW / APPROVED / REJECTED)
- Loading skeletons and empty/error states

## Depends on
- [[SupabaseBrowserClient]] — `createClient` for auth + query

## Used by
- [[MainDashboard]] — rendered when `mode === 'applications'`

## Notes
- Reads rows written by [[StructuredForm]]; the chat flow ([[ChatArea]]) does not persist applications, so chat-originated loans never appear here
- "View Details" button is present but not wired to anything
