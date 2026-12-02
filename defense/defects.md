# Verified defects — recorded before correction

Recorded 2 December 2026 (Asia/Manila). Discovery: AI-assisted code inspection and actual local test execution, not cross-team inspection. All fixes are working-tree changes; no commit has been created or attributed.

| ID | Title / module | Severity / priority | Reproduction and expected result | Observed result before fix | Root cause | Resolution / retest |
|---|---|---|---|---|---|---|
| DEF-001 | Guardhouse error recovery uses student destination / navigation | Medium / P2 | Sign in as security; open a nonexistent path; follow Return to dashboard. Expected `/security`. | Error template links `/dashboard`, which rejects security with 403. | `views/error.ejs:2` has only admin/student branches. | Pending correction; failing regression recorded. |
| DEF-002 | Static assets exhaust dynamic request budget / availability | Medium / P2 | Request `/css/design-system.css` 501 times on an isolated app; then request login. Static files should not consume the dynamic 500-request budget; application requests must remain limited. | Asset request 501 returns 429. Repeated page resource loads accelerate this limit. | Global limiter precedes `express.static` in `src/app.js:40`. | Pending correction; failing regression recorded. |
| DEF-003 | Profile accepts control characters / input validation | Low / P3 | Authenticated student submits `Student\\u0000Name` to profile with valid CSRF. Expected 422 and unchanged stored name. | 302 success and update called. | Profile uses length-only validation rather than shared control-character validation. | Pending correction; failing regression recorded. |
| DEF-004 | Comment-moderation migration SQL typo / deployment | High / P1 | Run existing comment-moderation migration test against its newly created disposable MySQL database. Expected successful repeatable migration preserving legacy visibility. | SQL parse error near `REFEzRENCES`; suite reports one failed child plus failed parent. | `scripts/comment-moderation-schema.sql:9` misspells `REFERENCES`. Present in repository before this audit. | Pending correction; existing integration test provides regression coverage. |

Evidence: `results/defects-before.txt`, `results/integration-before.txt`. Tests use isolated fixtures and disposable local databases. No defect was intentionally introduced. The input text above denotes a NUL character, not a new presentation account.

## DEF-005 — vulnerable transitive WebSocket dependency (recorded before update)

- Module: Socket.IO dependency tree; affected source: package-lock.json (`ws` 8.21.3 through socket.io-adapter 2.5.8, also engine.io-client).
- Severity: High; priority: P1. `npm audit --omit=dev --json` reports two affected package entries for one advisory chain.
- Reproduction: install the existing lockfile; run npm audit. No denial-of-service exploit was run against local or deployed services.
- Expected: supported patched WebSocket dependencies. Actual: an affected version is locked.
- Root cause: transitive version range retains ws below 8.23.0.
- Evidence: results/audit-before.txt; [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr), retrieved 2 December 2026. The advisory describes unbounded automatic pong buffering; it identifies 8.23.0 as a patched version.
- Planned correction: constrain ws to patched compatible major-8 versions, regenerate the lockfile, run audit and realtime integration tests. Status at discovery: Open; commit: none, working tree.

## Final local resolution and retest

| Defect | Implemented resolution | Current status | Actual retesting evidence | Related commit |
|---|---|---|---|---|
| DEF-001 | Security-specific return destination in error template | Fixed locally / retested | defects-after.txt; unit.txt guardhouse recovery test passes | Uncommitted |
| DEF-002 | Successful static reads precede dynamic limiter; Helmet and dynamic/auth limits retained | Fixed locally / retested | defects-after.txt; assets remain available and dynamic traffic still reaches 429 | Uncommitted |
| DEF-003 | Profile name uses shared bounded/control-character validator | Fixed locally / retested | defects-after.txt; 422 without persistence; existing profile browser workflow passes | Uncommitted |
| DEF-004 | Corrected REFERENCES SQL keyword | Fixed locally / retested | integration.txt: legacy migration preservation test passes; full suite 152 passed, 0 failed, 0 skipped | Uncommitted |
| DEF-005 | ws ^8.23.1 override; actual installed ws 8.23.1 throughout Socket.IO dependency tree | Fixed locally / retested | audit.txt: zero vulnerabilities; integration realtime tests and packaged production build pass | Uncommitted |

Local fixes are not claimed deployed. Open release verification: public `/healthz` returns 404. This is recorded separately in deployment.md and case LIVE-02; exact remote commit is unknown.
