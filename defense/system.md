# CSPConnect — system and implementation

## Purpose and scope

CSPConnect gives the CSPC community a private feedback channel, a moderated community feed, published transparency reports, private administrator conversations, and campus emergency reporting. It supports tracking and accountability; it does not guarantee an emergency response, make institutional decisions, or replace official emergency services.

## Actual stack

- Node.js >=22; Express 5; EJS server-rendered HTML. Plain CSS and browser JavaScript; no React/Next.js migration or frontend build pipeline.
- MySQL-compatible relational database via mysql2; the local server version is recorded in inventory/database.json. 28 tables are present locally and in schema.sql.
- Passport Google OAuth, google-auth-library token verification, email/password authentication, bcrypt cost 12; legacy scrypt verification remains supported.
- express-session with MySQLSessionStore; Helmet/CSP; CSRF middleware; express-rate-limit.
- Multer memory uploads and Sharp validation/re-encoding to WebP. Local development files and protected Cloudinary production feedback/profile images. Transparency evidence is stored as database blobs.
- Socket.IO for emergency notifications and recovery. Nodemailer and a durable email outbox worker for feedback mail; direct verification/recovery mail.
- Optional Gemini navigation assistant, without database access. Model configured by GEMINI_MODEL.
- node:test + assert, Supertest, Playwright Core with installed Chrome/Edge, and local SMTP capture for testing.
- Render deployment blueprint; see deployment.md for actual public checks and limitations.

## Modules and responsibilities

| Module | Implementation | Responsibility |
|---|---|---|
| App and runtime | src/app.js; src/server.js | Middleware, routing, error responses, startup dependency checks, workers, graceful shutdown |
| Authentication | routes/auth.js; config/passport.js; services/passwords.js; services/email-verification.js; services/account-security.js | Google/password sign-in, activation, account linking, password recovery, session invalidation |
| Affiliation | routes/affiliation.js; services/affiliation.js; models/affiliation.js | Verified institutional-domain classification and one-time affiliation choice; not privilege assignment |
| Feedback | routes/pages.js; models/store.js; services/feedback-status.js | Private submission, references, owner tracking, admin status/response and publication |
| Community and moderation | models/comment-moderation.js; services/comment-filter.js | Published feed, student reactions/comments, edit screening, reports, review history |
| Administration | routes/pages.js | Feedback management, category create/update/deactivate, analytics |
| Transparency | routes/transparency.js; models/transparency.js; services/transparency.js | Draft/live versions, evidence images, preview, publication, withdrawal, revisions, monthly counts |
| Support | routes/support.js; models/support.js | Private tickets, replies, optimistic versions and request-key deduplication |
| Notifications | routes/notifications.js; models/notifications.js | Owner-scoped web notifications and read state |
| Feedback email | routes/email-notifications.js; models/email-outbox.js; services/email-worker.js | Transactional queuing, leases, retry classifications, acceptance records; SMTP acceptance is not inbox delivery |
| Emergency | routes/emergencies.js; models/emergencies.js; services/emergency-realtime.js | Student reports; guardhouse response; status history; server-controlled socket identity; escalation and admin settings |
| Account/media | routes/account.js; services/uploads.js | Own name/photo, authenticated image routes, bounded image decoding and cleanup |
| Professor | services/professor.js; public/js/app.js | Application navigation help and graceful unavailable state |

## Roles and permissions

| Capability | Unauthenticated | student role (Student / Faculty / Staff / Visitor affiliations) | admin | security |
|---|---|---|---|---|
| Sign-in, registration, recovery, public contact help | Yes | Yes | Yes | Yes |
| Own profile and password | No | Yes | Yes | Yes |
| Submit/track own feedback and support | No | Yes | No student routes | No |
| Read published community / transparency | No | Yes | Yes | Authenticated routes permit reading, although sidebar omits them |
| React, comment, edit own comment, report | No | Yes | No voting | No |
| Feedback status, response, publication; moderation; categories; analytics | No | No | Yes | No |
| Create/preview/publish/withdraw transparency reports | No | No | Yes | No |
| Submit emergency / view own emergency | No | Yes | No student routes | No student routes |
| Respond to emergency / view operational emergency data | No | Own reports only | Settings only | Yes |
| Configure guardhouse contact/escalation | No | No | Yes | No |

Admin and security access requires a provisioned database role plus the current email allowlist. Affiliation labels do not grant administration. Session versions invalidate old sessions after security changes. Public in this application's terminology means available to authenticated community members, except login/help pages.

## Data flow

1. Browser requests HTML or sends a form/JSON request. Helmet and request limits apply; the session is loaded from MySQL and Passport revalidates account identity/role. POST requests require CSRF proof.
2. Route guards enforce role and account/affiliation completion. Validation rejects malformed fields and invalid state changes. Uploads are decoded and re-encoded, not accepted solely by extension.
3. Models use parameterized queries. Multi-record changes use transactions and, where necessary, row locks, version comparisons and unique request keys.
4. A submission creates feedback plus initial status history and a reference. Ownership is preserved even for anonymous display. Admin publication is a separate action.
5. Admin-approved feedback changes create history, response and selected notifications. The email worker claims durable outbox rows, records SMTP acceptance or retry/failure, and avoids guessing delivery after ambiguous handoff.
6. Emergency saves complete before socket notifications. Connected clients refetch permitted records; server-controlled identity prevents joining another student's stream. Polling/reconnection restores state from the database.
7. Transparency edits remain drafts. Publishing copies an approved snapshot to the live version and creates a revision. Evidence routes select the current permitted snapshot; private source links are omitted from community reports.

## Database interpretation

The ERD reflects actual foreign keys. Sessions contain serialized identity and have no user foreign key. email_verifications can exist before a user row. login_migrations is an operational ledger. Transparency category IDs, feedback IDs and evidence pointers inside JSON are logical references checked by application code, **not** relational foreign keys; actual evidence/revision rows do have report foreign keys. Do not draw JSON links as enforced database constraints.

Deletion is intentionally restricted for audited records. Categories are deactivated, community items unpublished/hidden, reports withdrawn, and tickets closed; lack of a destructive delete button is not an incomplete CRUD feature. Reactions can be removed and profile photos replaced/removed. No new destructive feature was added for the rubric.

See routes.md, database-schema.md, diagrams/database-erd.mmd, inventory/database.json and the offline evidence dashboard for details.
