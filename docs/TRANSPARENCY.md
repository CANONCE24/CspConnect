# Campus Transparency

Students open **Transparency** in the sidebar. Administrators use **Manage Transparency**, or **Create transparency report** on an existing feedback detail page. This is a signed-in community feature, with the same authentication and account-readiness checks as the rest of CSPConnect.

The board includes a monthly feedback overview, search, category and progress filters, paginated report cards, and report details. Reports can be Completed, In progress, or Decision explained. A report contains a reviewed concern summary, action or decision, responsible office, dates, optional evidence description and photo, related published discussions, and a publication/correction timeline.

## Publishing

1. Create a report or start from feedback. Starting from feedback copies text into an unpublished editor; it never copies attachments or publishes automatically.
2. Edit the public text, enter the responsible office, and add separately reviewed evidence if available. Link additional feedback by reference number.
3. Save the draft and review the preview. Completed reports require a past or current completion date. In progress reports require a next step and next update date. Photos require an image description.
4. Confirm the review and publish. Edits to an existing report remain private until published again. Subsequent publications require a public update note explaining the change.
5. Withdraw a report from its editor if needed. A reason is retained internally; its public page and evidence immediately become unavailable. The draft and audit history remain available to administrators.

Only feedback currently published in the Community Feed is linked on a public report. Private source references and student identities are never rendered there. Public report wording and photos still require administrator review. Report office names are informational, not account assignment or new permissions. Publishing does not change feedback statuses, send emails, or publish the source feedback.

## Reporting semantics

Monthly totals include feedback received during the selected calendar month in Asia/Manila, grouped by **current** status. They are not immutable month-end snapshots. Still open means Submitted, Under Review, or In Progress. Closed remains separate from Resolved because closing a record does not establish that the concern was resolved.

The report list shows reports whose latest publication/update falls in the selected month. These reports may address older submissions, so report counts and feedback totals are deliberately separate. Search/category/progress filters narrow the report list; they do not change the monthly overview. Archived categories remain selectable for historical reports.

## Storage and setup

Run `npm.cmd run db:migrate-transparency` on an existing installation, then restart the application. The additive, repeatable migration creates only `transparency_reports`, `transparency_evidence`, and `transparency_revisions`. Fresh installations include these definitions in `schema.sql`. The local database was migrated on December 2, 2026; no reports or demo records were inserted.

Separate draft and published JSON snapshots preserve reviewed text while edits are in progress. Publishing and withdrawing are transactional and guarded by a version check to prevent concurrent editors overwriting each other. Each publication retains an internal snapshot, actor, note, and timestamp.

Evidence accepts one JPEG, PNG, or WebP image up to 5 MB, checks actual image bytes, normalizes it with Sharp, and stores it in the database. Evidence is served through authenticated report routes with no-store caching; drafts additionally require administrator access. It does not use public Cloudinary URLs or the existing feedback attachment path. Retained evidence and revision snapshots are included in database backups.

## Verification

```powershell
npm.cmd run check
node --test tests/transparency.test.js
$env:TEST_DB='1'; node --test tests/transparency-database.test.js
```

The integration test owns and removes a temporary local database. It verifies migrations, month boundaries, draft/public separation, protected evidence, current source visibility, concurrent edits, withdrawals, validation, escaping, and real browser forms on desktop and mobile. QA images in `docs/qa/transparency-*.png` use isolated test data only.

The deployment preparation update on December 2, 2026 fixed the earlier Cloudinary failures. The main suite now reports 56 passed, 8 optional database tests skipped, and zero failures. The dedicated transparency database/browser suite is run separately and passes, including photo selection, preview, publication, and mobile layout. See [deployment preparation](DEPLOYMENT.md).

## Interface update

The board now uses a stronger campus-blue header, clearer metric cards and filters, and photo thumbnails on reports with evidence. The admin editor has an evidence/documentation upload panel with immediate image preview, filename and size, selection clearing, and a caption field. Photos remain private until the reviewed report is published.
