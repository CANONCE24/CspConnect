# Deployment record and readiness

Public URL supplied by the user: **https://cspcfeedbacksuggest.me**. Hosting configuration in the repository: **Render**, Node runtime, one instance, `npm ci --omit=dev`, `node src/server.js`, health path `/healthz`. No production deployment was performed during this audit.

## Actual checks

- `results/public-deployment.json` records timestamped public GETs, DNS, TLS, security headers and browser result. Certificate validation succeeded and TLS 1.3 was negotiated. Login and signup loaded; unauthenticated admin/security requests ended at login. No real login or form submission was performed remotely.
- **Deployed `/healthz` returned 404**, while local src/app.js implements it. The deployed CSP also differs from the current configuration. This is evidence of behavior/configuration mismatch, not proof of the exact deployed commit. Obtain the hosting release ID to identify it.
- `/defense/index.html` returned 404. The current app only exposes css/js/images as static directories; the evidence dashboard stays local.
- `results/deployment.txt` is a read-only preflight of the existing private production configuration and required hosted database tables. Passing it does not prove that the deployed service uses that same configuration or that all columns match.
- `results/build.txt` records a fresh production-only dependency install in `.local/defense-build` and a packaged Express/static-asset smoke test. No frontend bundler exists. The smoke's database health callback was deliberately stubbed; actual hosted connectivity is assessed separately.
- `results/audit-before.txt` preserves the vulnerable dependency finding. The updated audit and realtime tests verify the local patched lockfile, not the remote release.

## Before updating the live release

1. Review and commit the local changes. Record the real resulting commit SHA; do not deploy an uncommitted assumption.
2. Confirm the configured Render service/repository/branch. Keep production secrets in hosting environment settings, never the defense folder or Git.
3. Compare required schema/columns and take a provider backup before any migration. The comment migration typo is fixed locally; tested disposable databases do not authorize production writes.
4. Run the documented read-only preflight with the intended environment. Set UPLOAD_STORAGE=cloudinary in production; the example's local default must be changed. Production MySQL uses certificate verification and optional DB_SSL_CA.
5. Preserve ADMIN_EMAILS and SECURITY_EMAILS, valid APP_URL and exact Google callback, SMTP and Cloudinary credentials. Optional Professor configuration must use a currently supported model for the account.
6. Obtain user approval for the concrete deployment. After release, verify /healthz, login, private images, each role, email receipt, realtime recovery, and persistence. Record the actual release commit and results.

## Remaining production checks

Real Google consent, SMTP inbox receipt, Cloudinary upload/restart persistence, authenticated student/admin/guard workflows and official emergency contact validation remain unexecuted here. They require user-owned accounts, approved live test data and/or campus confirmation. No deployment-ready claim should hide these limits.
