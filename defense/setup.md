# Setup and defense commands

## Fresh local installation

1. Install Node.js 22 or later and a MySQL-compatible server. Chrome or Edge is required for browser tests.
2. Run `npm ci`. Copy `.env.example` to `.env` only if `.env` does not already exist. Do not overwrite configured secrets.
3. Generate a session secret using `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and save it privately as SESSION_SECRET. Never paste its output into evidence.
4. Set DB_HOST, DB_PORT, DB_USER and DB_PASSWORD for your local server. Choose a **new**, unused DB_NAME beginning `cspc_`. For this existing workspace preserve its configured database and port.
5. For a fresh database only, run `npm run db:setup`. This refuses to overwrite any existing database. It creates the schema and configuration categories, not presentation accounts.
6. Configure SMTP privately for activation/recovery. Configure Google OAuth only if using it; its callback must match APP_URL/auth/google/callback. Professor is optional and requires a valid Gemini API key/model.
7. Run `npm run check`, then `npm start`. The existing local startup helper runs only if its separate MySQL configuration exists. Otherwise start the configured MySQL service yourself.

On PowerShell with blocked npm.ps1, use `npm.cmd` in place of `npm`.

## Existing database / migrations

Do not re-run fresh setup or any reset script to update an existing system. Back up first (`node scripts/backup-local-db.js` for the supported local setup). Keep backups outside defense; they contain personal data and credentials/hashes.

Available additive migration commands: `db:migrate-auth`, `db:migrate-login`, `db:migrate-affiliation`, `db:migrate-emergency`, `db:migrate-email`, `db:migrate-notifications`, `db:migrate-comments`, `db:migrate-support`, `db:migrate-transparency`, `db:migrate-uploads`. Follow the applicable migration's preconditions and existing deployment instructions; do not apply every migration blindly. This audit tested migrations in disposable databases and did not migrate the user's production database.

## Accounts

Keep presentation credentials in a private password manager. They are intentionally absent from this folder. `admin:provision` requires an existing allowlist entry and temporary ADMIN_BOOTSTRAP_EMAIL/PASSWORD and is restricted to local use. `security:provision` requires an existing account and SECURITY_PROVISION_EMAIL plus SECURITY_EMAILS. Do not change roles during the live presentation. Confirm the three existing role logins privately beforehand.

## Repeatable verification

| Command | Purpose |
|---|---|
| `npm test` | Fast default node:test suite; database-dependent cases are explicitly skipped without TEST_DB=1 |
| `npm run test:defense` | Capture syntax, unit/HTTP coverage, complete isolated local DB tests, browser QA and workflow results |
| `node scripts/defense-evidence.js unit` | Capture source-only coverage and default test results |
| `node scripts/defense-evidence.js integration` | Enable actual local DB integration; creates/drops only owned disposable test databases |
| `node scripts/defense-evidence.js build audit` | Fresh production dependency install/package smoke and current npm advisory scan |
| `node scripts/defense-evidence.js deployment` | Read-only configured .env.deploy validation; never initializes a database |
| `node scripts/defense-public-check.js` | Public GET/TLS/browser inspection of the user-supplied deployed URL |
| `node scripts/defense-inventory.js` | Regenerate route, schema metadata, environment-name and Git/source-hash inventory |
| `node scripts/defense-report.js` | Rebuild the offline dashboard from saved evidence |

TEST_DB requires local create/drop privileges for disposable test schemas. No test passwords or temporary verification tokens are valid presentation credentials. The browser tests use either fixture stores or separately created test databases, not the application's presentation records.
