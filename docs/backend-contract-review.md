# Mobile backend contract review

Reviewed on 2026-12-07 against the local Process Hub backend and mobile client. Recheck routes, controllers and tests when contracts change; this is a working reference, not a replacement for server authorization.

## Source of truth

- The backend mounts route-specific controllers through `src/routes/index.ts`. The brief's `src/controllers/api.controller.ts` no longer exists; inspect the relevant controller instead.
- `/api/v1` is rewritten to the existing `/api` routes. Responses vary by endpoint. Errors can include `error`, `code` and `requestId`.
- `docs/openapi.json` currently describes seven core paths and is incomplete. Use routes and controllers for the complete contract.
- `tests/lifecycle.local.mjs` covers the lifecycle using synthetic data and mocked storage and scanning. `tests/workflow-api.local.mjs` exercises case scope, version conflicts and idempotency. These examples do not verify a real device, bucket or scanner.

## Integration boundaries

- Login accepts `identifier` and `password`; sessions and eight-hour bearer tokens are server controlled. No refresh-token endpoint exists. The mobile app keeps the token in memory.
- MD, PC and AH can see all cases; other roles are limited by assignment and/or stage. The server filters sensitive fields and checks every request. A previously visible case can become inaccessible after a transition.
- `GET /cases/page` returns scoped cursor pages. Management-customer search and Process Hub customer creation use different data sources. Notifications are an in-app feed of at most 100 recent items with `hasMore`, not push delivery or a paginated history.
- `GET /cases/:id` and `/available-actions` return server-derived transitions. A transition can still be rejected when prerequisites change. The case transition accepts `expectedVersion` and an `Idempotency-Key`; retries of an uncertain command must retain the exact body and key.
- Customer-document replacement and installation/DCR uploads use separate endpoints. Installation uploads are registered before binary content is sent; clean pending uploads can be listed or deleted. The server enforces MIME, signature, size and scanning checks.
- A case has one primary status and embedded history. `SUBSIDY_DONE` is a workflow status, not an independently defined project-completion policy. Some finance and admin fields are omitted for roles without access.

## Mobile work to address in later sections

1. **Transport and sessions (sections 5–6):** `src/api.ts` validates configuration, distinguishes timeout and network errors, and preserves safe request IDs. Authenticated requests are guarded against session changes and clear the session on 401. Response schemas, native redirect behavior, and session isolation on real devices still require verification.
2. **Roles and redaction (sections 4 and 7):** `src/types.ts` models disbursements as optional because the backend removes them for non-bank roles. The case screen reconciles the case ID, status, version and transitions with the available-actions response; the backend remains responsible for authorization and redaction.
3. **Retries (section 9):** An interrupted transition retains its exact serialized command and key in memory. The app offers an exact retry or an explicit case-history review, and displays the backend's safe conflict message. The in-memory retry is cleared on sign-out; process termination and real-device interruption behavior still need testing.
4. **Uploads (section 10):** content retries retain the same prepared bytes and registration in memory. The app confirms clean pending uploads, refreshes case actions after mutations, and reports cleanup or registration uncertainty. A pending upload list contains only clean uploads, so it cannot resolve every unknown registration. Real-device storage, scanning and interruption tests remain necessary.
5. **Notifications and testing (sections 8 and 12):** the mobile feed displays the `hasMore` limit when returned. Validate role-specific flows with synthetic accounts and test camera, file selection, interruptions and accessibility on devices.

No backend endpoints, permission model or production database changes were introduced by this review. Subsequent isolated backend integration tests passed; they used synthetic data, mocked storage and a fake scanner. Device and production-integration tests remain open; see `section-12-acceptance.md`.
