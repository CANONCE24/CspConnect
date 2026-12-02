# Deployment preparation

The application includes a Render blueprint (`render.yaml`), a read-only preflight (`npm run check:deploy`), HTTPS and configuration checks, verified MySQL TLS, authenticated Cloudinary storage for feedback/profile images, persistent database-backed transparency photos, and `/healthz` for database readiness. Run one web instance while the emergency Socket.IO service uses process-local delivery.

## Release steps

Database pools default to two connections per process (`DB_CONNECTION_LIMIT=2`), queuing concurrent dashboard queries. Keep the combined connections from all instances, overlapping deployments, workers, and database tools below the provider's per-user quota. `ER_USER_LIMIT_REACHED` can indicate an account resource quota; check the provider's full error for the exact limit if it persists after reducing connections.

1. Use Node.js 22 and a hosted MySQL/MariaDB database with verified TLS. Set `DB_SSL_CA` to the provider's PEM certificate if its certificate chain is not in the system trust store; escaped newlines are accepted. Never disable certificate verification.
2. Configure the hosting dashboard with `NODE_ENV=production`, `HOST=0.0.0.0`, `APP_URL` (the actual HTTPS origin), a random `SESSION_SECRET` of at least 32 characters, `ADMIN_EMAILS`, and `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`. The `DATABASE_*` aliases also work and take precedence. The hosting service supplies `PORT`.
3. Set `UPLOAD_STORAGE=cloudinary` and all three `CLOUDINARY_*` credentials. New feedback images and avatars use authenticated Cloudinary assets and server-side access checks. Transparency evidence is stored in MySQL, so it survives server replacement without a persistent web-server disk. Include that data in database backups. Copy any retained local feedback/avatar uploads into durable protected storage before moving an existing installation.
4. Configure SMTP (`SMTP_ENABLED=true`, host, port, secure flag, user, password, from address) for verification, password recovery, and feedback messages. Disable `SMTP_ALLOW_INSECURE_LOCAL`. For port 465 use `SMTP_SECURE=true`; for STARTTLS on 587 use `false`.
5. For Google login, configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL=<APP_URL>/auth/google/callback`. Register the exact callback URL with Google. Optionally configure Gemini and the security account settings. The emergency module remains a prototype; deployment preparation does not establish operational emergency-service readiness.
6. Initialize a **new empty** hosted database with `npm run db:setup-hosted -- --database=EXACT_DATABASE_NAME`. Never run setup against an existing database. Existing installations use the applicable additive migrations, including `npm run db:migrate-transparency` and `npm run db:migrate-uploads` for this release.
7. Run `npm run check:deploy` with the production environment. A private environment file can be selected with `npm run check:deploy -- --env=PATH`. The command reads configuration and schema without changing data or printing credentials.
8. Build with `npm ci --omit=dev`, start with `node src/server.js`, and set the health check path to `/healthz`. The supplied Render blueprint configures these. Supply optional Google/Gemini/security values in the dashboard as needed.
9. On the deployed HTTPS URL, verify student/admin sign-in, OTP email, password recovery, a private feedback photo, a transparency draft photo, publication and withdrawal, notification delivery, and mobile rendering. These live provider checks cannot be established by mocked integration tests.

Do not upload `.env`, `.env.deploy`, `.local`, database backups, or test fixtures as public assets. No credentials are included in the deployment blueprint. Publishing the code does not copy local feedback data to the hosted database.

Verified Google sign-in grants administrator access to addresses in `ADMIN_EMAILS`, including new accounts. Existing password accounts still require the account-linking proof before Google can sign in. Set this variable in Render; local `.env.deploy` changes are not automatically applied there. Security accounts require both `SECURITY_EMAILS` and provisioning with `npm run security:provision` after the account is created and verified.

## Preparation record — December 2, 2026

- The existing private deployment environment passed configuration and required-table checks against its hosted database with certificate verification enabled.
- Added only the missing transparency tables and nullable legacy upload-URL column to the configured hosted database. Existing hosted users and activity were preserved; local examples were not copied there.
- Fixed the three previously failing Cloudinary tests: new uploads use authenticated assets, protected proxy delivery, and explicit storage failures.
- Updated vulnerable dependencies and scoped nodemon's minimatch override. `npm audit` reported zero vulnerabilities.
- Local example feedback/report wording was rewritten without test labels. These remain fictional demonstration records; the change does not establish that the described campus actions occurred. No evidence photos were fabricated or added to those records.
- Code publication and live OAuth/SMTP/Cloudinary-provider verification are still release steps. A successful configuration check is not a deployment.

References: [Render Express deployment](https://render.com/docs/deploy-node-express-app), [Render health checks](https://render.com/docs/health-checks), [Cloudinary authenticated media](https://cloudinary.com/documentation/control_access_to_media).
