# ECWOCS27 Starter Issues Backlog (Project Admin Guide)

Use this checklist to create initial GitHub Issues for **ECWOCS27** contributors, labeled with `ecwocs27` and an appropriate tier (`level-1`, `level-2`, `level-3`).

> Tip: Keep issues small, independent, and well-scoped so contributors can earn PRs cleanly without merge conflicts.

## Recommended GitHub Labels

| Label | Purpose |
| --- | --- |
| `ecwocs27` | Tracked under ECWOCS27 |
| `good-first-issue` | Beginner-friendly starter task |
| `level-1` | Small fix, docs, or minor UI improvement |
| `level-2` | Moderate feature or API + UI slice |
| `level-3` | Larger feature requiring tests and design care |
| `ui` / `backend` / `testing` / `documentation` | Area tag |

## Suggested Starter Issues

### Level 1 (`good-first-issue`, `ecwocs27`, `level-1`)

1. **Add copy-to-clipboard button for pass code on Ticket page**
   - Scope: `client/src/pages/TicketPage.jsx`
   - Acceptance: Clicking "Copy code" copies the pass code and shows brief confirmation feedback.

2. **Add search bar to filter upcoming events on Home page**
   - Scope: `client/src/pages/Home.jsx`
   - Acceptance: Case-insensitive filtering by event title or venue, with a clear empty state.

3. **Add keyboard shortcut / auto-focus helper for manual code entry on Scan page**
   - Scope: `client/src/pages/Scan.jsx`
   - Acceptance: After manual check-in submission, clear the input and refocus it so gate volunteers can type the next code quickly.

4. **Document common troubleshooting errors in README**
   - Scope: `README.md`
   - Acceptance: Cover missing `JWT_SECRET`, MongoDB connection failures, and camera permission behavior on HTTP vs HTTPS.

5. **Add unit tests for pass code normalization and validation helpers**
   - Scope: `server/test/`
   - Acceptance: Test `server/src/codes.js` and `server/src/validate.js` edge cases.

### Level 2 (`ecwocs27`, `level-2`)

6. **Allow organizers to edit an existing event**
   - Scope: `PUT/PATCH /api/events/:id` in `server/src/routes/events.js` + edit form in `client/`
   - Acceptance: Only the event owner can edit; capacity cannot be lowered below current `registered` count; add API tests.

7. **Allow organizers to delete an event**
   - Scope: `DELETE /api/events/:id` in `server/src/routes/events.js` + confirmation button on Dashboard
   - Acceptance: Only the owner can delete; clean up associated tickets; add API tests.

8. **Export event attendee & check-in list as CSV**
   - Scope: `GET /api/events/:id/export` (owner-only) + button in Dashboard
   - Acceptance: Outputs CSV with attendee name, email, pass code, and check-in status/time; protect against CSV formula injection; add tests.

9. **Add downloadable / printable QR pass view**
   - Scope: `client/src/pages/TicketPage.jsx` and print styles in `client/src/index.css`
   - Acceptance: Clean print layout or "Download PNG" button for the QR pass.

### Level 3 (`ecwocs27`, `level-3`)

10. **Add forgot-password / password reset flow**
    - Scope: Backend reset token model/endpoints + frontend form
    - Acceptance: Time-limited single-use hashed token, rate-limited endpoint, no user enumeration, full API tests.

11. **Add pass lookup / recovery by email for an event**
    - Scope: Rate-limited endpoint + UI flow
    - Acceptance: Avoid exposing attendee data publicly; document how email delivery integrates via SMTP/env vars.
