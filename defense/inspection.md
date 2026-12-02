# Source code inspection — AI-assisted, not cross-team

Date: 2 December 2026 (Asia/Manila). Scope: current working tree, not just committed HEAD. Sources are traceable through inventory/source-hashes.json. Reviewer: Codex AI assistant. Independent human/team review is pending.

## Findings

| ID | File / location | Identified problem | Severity | Recommendation / implemented resolution | Verification | Commit |
|---|---|---|---|---|---|---|
| SC-001 / DEF-001 | views/error.ejs:2 | Guard error recovery points to a forbidden student route | Medium | Add security-specific dashboard destination; implemented | Before/after regression; role remains restricted | Uncommitted |
| SC-002 / DEF-002 | src/app.js:40–43 | Static resources count against dynamic request limit | Medium | Serve successful public assets after Helmet but before dynamic limiter; implemented | 501 static requests succeed; dynamic allowance still enforced | Uncommitted |
| SC-003 / DEF-003 | src/routes/account.js:16 | Profile length-only validation allows control characters | Low | Use existing bounded validator; implemented | 422 and no persistence for NUL input; profile workflow retested | Uncommitted |
| SC-004 / DEF-004 | scripts/comment-moderation-schema.sql:9 | SQL keyword misspelled, preventing upgrade | High | Correct REFERENCES; implemented | Actual disposable-DB migration test and full integration suite | Uncommitted |
| SC-005 / DEF-005 | package.json overrides; package-lock.json ws entries | Transitive ws affected by current high-severity DoS advisory | High | Patched major-8 ws constraint and regenerated lockfile; implemented | npm advisory audit and realtime integration suite after update | Uncommitted |
| SC-006 | .env.example | Runtime UPLOAD_STORAGE and DATABASE_* aliases absent from example; provisioning variables unexplained | Low | Add safe blank aliases, explicit local storage default and local provisioning/test comments; implemented | inventory/environment.json has zero missing runtime variable names | Uncommitted |
| SC-007 | public/css/app.css and design-system.css | Legacy visual rules and retired hero selectors coexist with centralized presentation layer | Low | Consolidate obsolete selectors in a future focused cleanup; retain working layout for defense | Prior and current browser checks; no claim that all redundant rules were removed | Open improvement; no commit |
| SC-008 | src/models/transparency.js:89–96; list JSON filters | Linked feedback lookup uses bounded per-ID queries; JSON filtering is not indexed as relational columns | Low | Up to 30 links are validated; batching/index redesign is optional if measured volume warrants it | Code inspection; no load test or production performance claim | Deferred; no architectural change |

Line numbers describe this audit snapshot; use the named function/statement and source hashes when subsequent edits shift lines.

## Security and correctness review

| Area | Inspected implementation / evidence | Assessment and limits |
|---|---|---|
| Authentication | config/passport.js; routes/auth.js; passwords, email-verification, account-security services; login/auth/affiliation suites | Verified Google identity claims, explicit account-link proof, activation limits, password hashing and session-version invalidation tested locally. Real OAuth consent remains pending. |
| Authorization | middleware/auth.js; store.detail/public DTO; support identity; emergency identity; transparency admin guards | Owner, role and publication boundaries are enforced in routes/models. Cross-user/role and private source/evidence tests run. Published community routes permit any authenticated role; this is documented rather than silently changed. |
| Input / query handling | utils/validation.js; route validators; parameterized model queries | ID/type/category/length validation, escaped text, and SQL literal searches tested. Dynamic SQL fragments select allowlisted columns/order clauses; user values use parameters. Profile control-character gap corrected. |
| Transactions / duplicates | feedback-status, support, emergencies, comment moderation, transparency models | Locks, unique constraints, request keys and version checks protect applicable multi-record operations. General feedback submission does not have a database request-key column; do not claim every POST is idempotent. |
| Rendering / XSS | EJS escaped expressions; partial includes; browser DOM textContent | Untrusted content is escaped in normal rendering and covered by HTTP/database tests. This is not a third-party penetration-test certification. |
| Uploads | services/uploads.js; routes/account.js/pages.js/transparency.js | Byte signatures, bounded decoding, WebP normalization and authenticated image endpoints tested. Current production preflight refuses legacy direct cloud attachment URLs. Cloudinary integration tests use a controlled adapter; real hosted upload remains pending. |
| CSRF / session / headers | csrf.js; app.js; session-store.js | Constant-time token comparison, scoped multipart token support, HttpOnly/SameSite cookies, production Secure cookies and CSP inspected/tested. Session data stays server-side. |
| Realtime | emergency-realtime.js; emergency-database.test.js | Same-origin gate, session/CSRF identity, role revalidation, server-controlled rooms and reconnect recovery tested. Human alarm audibility still pending. |
| Email | email-outbox.js; email-worker.js; feedback-email.js | Lease claims, retry classification, rollback and acceptance records tested with local SMTP. Acceptance is not proof of real inbox receipt. |
| Error handling | app.js; error.ejs; async route tests | Production masks dependency internals; validation/API status responses exercised. Guard recovery bug fixed. |
| Deployment | render.yaml; env.js; check-deployment.js; package install/audit | Render is configured for one instance. Rate-limit stores are process-local; horizontal scale would require shared limiting and realtime coordination. No scale claim made. |
| Maintainability | shared EJS partials; design tokens; duplicated legacy CSS; migrations | Existing architecture retained. Concrete migration failure and dependency issue fixed; larger cleanup deferred. |
| AI provenance | ai-use.md; conversation evidence and current diff | Known assistance disclosed; original authorship and human review not inferred. |

## Independent inspection required by the rubric

No other team's attributable findings were supplied. This report must not be relabeled as cross-team inspection. Ask the other team to append its signed/name-and-date findings and retain them separately. Record accepted fixes and retest evidence afterward.
