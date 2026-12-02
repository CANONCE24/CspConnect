# Live demonstration sequence and user-task readiness

Use separate browser profiles for student, admin and guardhouse. Keep credentials, reset links, verification codes, .env files and database session contents off the projector. Use approved demonstration issues; do not present synthetic fixture screenshots as real campus incidents.

## Before the defense

- Privately confirm all three accounts and correct roles; confirm no forced password change interrupts the session.
- Choose local or live environment and announce which one is being demonstrated. Current local fixes are not proven deployed.
- Run `npm run check` and `npm test`; keep the saved full integration/browser logs available for time-limited presentation.
- Open defense/index.html locally. Check screenshots and diagrams can be viewed offline.
- Verify audio on the actual presentation device; obtain the official guardhouse number from an authorized source. Do not place an unsolicited test emergency call.
- Prepare a non-sensitive image and a clear demonstration feedback scenario. Explain anonymous display vs administrator access to ownership.

## Suggested sequence

| Step | Role / task | What to demonstrate | Evidence backup |
|---|---|---|---|
| 1 | Public | Sign-in/recovery options; registration activation explanation | login-desktop, email-verification screenshots |
| 2 | Student | Dashboard; submit feedback with category, image and anonymous option; reference and private tracking | submission-success, submit-feedback |
| 3 | Other student | Private feedback URL denied; only published feed is visible | FB-01 / privacy test log |
| 4 | Admin | Review submission, edit approved response, choose delivery method, preview/confirm update, publish | feedback-update-controls / confirmation |
| 5 | Student | Owner notification and status history; react/comment on public post | notifications and community screenshots |
| 6 | Admin | Moderate a flagged comment; retain history; category activation and real-data analytics | comment-moderation screenshots; ADMIN-01 results |
| 7 | Admin → Student | Draft transparency update, upload evidence/caption, preview and publish; read report and monthly totals | transparency editor/report/board |
| 8 | Student ↔ Admin | Private support conversation, reply, close/reopen | support-conversation and contact-messages |
| 9 | Student → Guard | Controlled emergency report; popup; Respond; history/status; explain offline and audio restrictions | emergency-alarm and emergency-security |
| 10 | Any signed-in role | Own profile/photo; password security; sign out | account screenshots and workflow results |
| 11 | Student | Professor application help; unavailable-state explanation if not configured | PROF-01 result |
| 12 | Technical | Architecture, ERD, route/permission table, defects before/after, actual test totals, dependency audit, release mismatch | Offline dashboard and raw logs |

## Important explanations for panel questions

- Affiliation and authorization role are different; Faculty/Staff/Visitor affiliations still use the student-role feedback workflow.
- Audited data is closed, hidden, unpublished or withdrawn rather than silently deleted.
- Transactions and request keys protect applicable operations, not every possible duplicate submission.
- The email outbox records SMTP acceptance/retries; it cannot guarantee inbox placement.
- AI-generated guidance is not official institutional policy. Explain the actual tools and tests, and distinguish AI inspection from another team's review.
- Do not claim full rubric completion until independent inspection, deployment-version verification and human rehearsal are complete.
