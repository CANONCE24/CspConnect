# Actual local database schema

Database engine: 10.4.32-MariaDB. Captured from information_schema, not inferred from a generic ERD. No personal records included.

## account_action_tokens

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| token_hash | char(64) | NO | PRI |  |
| user_id | int(10) unsigned | NO | MUL |  |
| purpose | enum('verify','reset') | NO |  |  |
| expires_at | datetime(3) | NO |  |  |
| used_at | datetime(3) | YES |  |  |
| created_at | datetime(3) | NO |  |  |

## categories

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| name | varchar(100) | NO | UNI |  |
| active | tinyint(1) | NO |  |  |
| created_at | datetime | NO |  |  |
| updated_at | datetime | NO |  | on update current_timestamp() |

## comment_moderation

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| comment_id | int(10) unsigned | NO | PRI |  |
| state | enum('Published','Pending','Approved','Removed') | NO | MUL |  |
| reasons_json | longtext | YES |  |  |
| version | int(10) unsigned | NO |  |  |
| reviewed_by | int(10) unsigned | YES | MUL |  |
| reviewed_at | datetime(3) | YES |  |  |

## comment_moderation_history

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| comment_id | int(10) unsigned | NO | MUL |  |
| actor_id | int(10) unsigned | NO | MUL |  |
| action | enum('Submitted','Edited','Reported','Approved','Removed','Restored') | NO |  |  |
| state | enum('Published','Pending','Approved','Removed') | NO |  |  |
| version | int(10) unsigned | NO |  |  |
| body_snapshot | varchar(500) | NO |  |  |
| reasons_json | longtext | YES |  |  |
| note | varchar(300) | NO |  |  |
| request_key | varchar(100) | YES |  |  |
| created_at | datetime(3) | NO |  |  |

## comment_reports

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| comment_id | int(10) unsigned | NO | MUL |  |
| reporter_id | int(10) unsigned | NO | MUL |  |
| reason | enum('harassment','offensive','spam','inappropriate','other') | NO |  |  |
| details | varchar(300) | NO |  |  |
| created_at | datetime(3) | NO |  |  |
| resolved_at | datetime(3) | YES |  |  |
| resolved_by | int(10) unsigned | YES | MUL |  |

## email_verifications

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| email | varchar(254) | NO | PRI |  |
| challenge_id | char(64) | NO | UNI |  |
| code_hash | char(64) | NO |  |  |
| name | varchar(200) | NO |  |  |
| password_hash | varchar(255) | NO |  |  |
| expected_hash | varchar(255) | YES |  |  |
| user_id | int(10) unsigned | YES | MUL |  |
| expires_at | datetime(3) | NO |  |  |
| attempts | tinyint(3) unsigned | NO |  |  |
| sent_at | datetime(3) | NO |  |  |
| consumed_at | datetime(3) | YES |  |  |
| hour_started_at | datetime(3) | NO |  |  |
| send_count | tinyint(3) unsigned | NO |  |  |

## emergency_history

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI | auto_increment |
| report_id | char(36) | NO | MUL |  |
| actor_id | int(10) unsigned | YES | MUL |  |
| action | varchar(40) | NO |  |  |
| previous_status | varchar(20) | YES |  |  |
| status | varchar(20) | NO |  |  |
| created_at | datetime(3) | NO |  |  |

## emergency_reports

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | char(36) | NO | PRI |  |
| reporter_id | int(10) unsigned | NO | MUL |  |
| request_key | char(36) | NO |  |  |
| type | enum('Medical','Fire','Accident','Security Threat','Other') | NO |  |  |
| location | varchar(200) | NO |  |  |
| description | text | NO |  |  |
| contact_number | varchar(16) | YES |  |  |
| status | enum('Submitted','Acknowledged','Responding','Resolved') | NO | MUL |  |
| acknowledged_by | int(10) unsigned | YES | MUL |  |
| acknowledged_at | datetime(3) | YES |  |  |
| resolved_at | datetime(3) | YES |  |  |
| escalated_at | datetime(3) | YES |  |  |
| created_at | datetime(3) | NO |  |  |
| updated_at | datetime(3) | NO |  |  |

## emergency_settings

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | tinyint(3) unsigned | NO | PRI |  |
| guardhouse_number | varchar(16) | NO |  |  |
| number_verified | tinyint(1) | NO |  |  |
| escalation_minutes | int(10) unsigned | NO |  |  |
| updated_by | int(10) unsigned | NO | MUL |  |
| updated_at | datetime(3) | NO |  |  |

## emergency_settings_history

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI | auto_increment |
| actor_id | int(10) unsigned | NO | MUL |  |
| settings_json | text | NO |  |  |
| created_at | datetime(3) | NO |  |  |

## feedback

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| user_id | int(10) unsigned | NO | MUL |  |
| category_id | int(10) unsigned | NO | MUL |  |
| reference | varchar(40) | YES | UNI |  |
| type | enum('Suggestion','Complaint','Concern','General Feedback','Appreciation') | NO | MUL |  |
| title | varchar(150) | NO |  |  |
| description | text | NO |  |  |
| is_anonymous | tinyint(1) | NO |  |  |
| attachment_path | varchar(255) | YES |  |  |
| attachment_mime | varchar(50) | YES |  |  |
| status | enum('Submitted','Under Review','In Progress','Resolved','Closed') | NO | MUL |  |
| is_published | tinyint(1) | NO | MUL |  |
| published_at | datetime | YES |  |  |
| created_at | datetime | NO |  |  |
| updated_at | datetime | NO |  | on update current_timestamp() |
| resolved_at | datetime(3) | YES |  |  |

## feedback_comments

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| feedback_id | int(10) unsigned | NO | MUL |  |
| user_id | int(10) unsigned | NO | MUL |  |
| body | varchar(500) | NO |  |  |
| is_hidden | tinyint(1) | NO | MUL |  |
| created_at | datetime | NO |  |  |
| updated_at | datetime | NO |  | on update current_timestamp() |

## feedback_email_attempts

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI | auto_increment |
| notification_id | char(36) | NO | MUL |  |
| attempt_number | tinyint(3) unsigned | NO |  |  |
| outcome | enum('Processing','Accepted','TemporaryFailure','Failed','Unconfirmed') | NO |  |  |
| error_code | varchar(50) | YES |  |  |
| started_at | datetime(3) | NO |  |  |
| finished_at | datetime(3) | YES |  |  |

## feedback_email_outbox

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | char(36) | NO | PRI |  |
| feedback_id | int(10) unsigned | NO | MUL |  |
| history_id | int(10) unsigned | NO | UNI |  |
| kind | enum('Acknowledged','Resolved','Rejected','StatusUpdated') | NO |  |  |
| recipient | varchar(254) | NO |  |  |
| payload_json | text | NO |  |  |
| state | enum('Pending','Processing','Sent','Failed') | NO | MUL |  |
| attempt_count | tinyint(3) unsigned | NO |  |  |
| next_attempt_at | datetime(3) | NO |  |  |
| lease_token | char(36) | YES |  |  |
| lease_expires_at | datetime(3) | YES |  |  |
| last_error | varchar(50) | YES |  |  |
| accepted_at | datetime(3) | YES |  |  |
| created_at | datetime(3) | NO |  |  |

## feedback_email_retries

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | bigint(20) unsigned | NO | PRI | auto_increment |
| notification_id | char(36) | NO | MUL |  |
| requested_by | int(10) unsigned | NO | MUL |  |
| created_at | datetime(3) | NO |  |  |

## feedback_notifications

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| user_id | int(10) unsigned | NO | MUL |  |
| feedback_id | int(10) unsigned | YES | MUL |  |
| kind | enum('StatusUpdated','AdminResponse','Published','Unpublished','SupportNew','SupportReply','SupportStatus') | NO |  |  |
| message | varchar(600) | NO |  |  |
| event_key | varchar(100) | NO | UNI |  |
| read_at | datetime(3) | YES |  |  |
| created_at | datetime(3) | NO |  |  |
| support_ticket_id | int(10) unsigned | YES | MUL |  |

## feedback_reactions

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| feedback_id | int(10) unsigned | NO | MUL |  |
| user_id | int(10) unsigned | NO | MUL |  |
| kind | enum('support','not_helpful') | NO |  |  |
| created_at | datetime | NO |  |  |
| updated_at | datetime | NO |  | on update current_timestamp() |

## feedback_responses

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| feedback_id | int(10) unsigned | NO | MUL |  |
| admin_id | int(10) unsigned | NO | MUL |  |
| body | text | NO |  |  |
| created_at | datetime | NO |  |  |

## feedback_status_history

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| feedback_id | int(10) unsigned | NO | MUL |  |
| previous_status | enum('Submitted','Under Review','In Progress','Resolved','Closed') | YES |  |  |
| status | enum('Submitted','Under Review','In Progress','Resolved','Closed') | NO |  |  |
| changed_by | int(10) unsigned | NO | MUL |  |
| created_at | datetime | NO |  |  |
| resolution_summary | text | YES |  |  |
| additional_message | text | YES |  |  |
| rejection_reason | text | YES |  |  |
| request_key | char(36) | YES |  |  |

## login_migrations

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| name | varchar(100) | NO | PRI |  |
| applied_at | datetime(3) | NO |  |  |

## sessions

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| session_id | varchar(128) | NO | PRI |  |
| expires | bigint(20) unsigned | NO | MUL |  |
| data | mediumtext | NO |  |  |

## support_history

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| ticket_id | int(10) unsigned | NO | MUL |  |
| actor_id | int(10) unsigned | NO | MUL |  |
| action | enum('Created','UserReply','AdminReply','StatusChanged') | NO |  |  |
| previous_status | enum('Open','Pending','Closed') | YES |  |  |
| status | enum('Open','Pending','Closed') | NO |  |  |
| version | int(10) unsigned | NO |  |  |
| request_key | char(36) | NO |  |  |
| created_at | datetime(3) | NO |  |  |

## support_messages

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| ticket_id | int(10) unsigned | NO | MUL |  |
| sender_id | int(10) unsigned | NO | MUL |  |
| sender_role | enum('student','admin') | NO |  |  |
| body | text | NO |  |  |
| request_key | char(36) | NO |  |  |
| created_at | datetime(3) | NO |  |  |

## support_tickets

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| reference | varchar(32) | YES | UNI |  |
| user_id | int(10) unsigned | NO | MUL |  |
| affiliation | enum('Student','Faculty','Staff','Visitor') | YES |  |  |
| category | enum('Account Issues','Feedback Concerns','Technical Support','Privacy Concerns','General Inquiry','Others') | NO |  |  |
| subject | varchar(150) | NO |  |  |
| status | enum('Open','Pending','Closed') | NO | MUL |  |
| version | int(10) unsigned | NO |  |  |
| request_key | char(36) | NO |  |  |
| created_at | datetime(3) | NO |  |  |
| updated_at | datetime(3) | NO |  |  |

## transparency_evidence

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| report_id | int(10) unsigned | NO | MUL |  |
| image | mediumblob | NO |  |  |

## transparency_reports

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| draft_json | longtext | NO |  |  |
| published_json | longtext | YES |  |  |
| version | int(10) unsigned | NO |  |  |
| published_version | int(10) unsigned | YES |  |  |
| created_by | int(10) unsigned | NO | MUL |  |
| updated_by | int(10) unsigned | NO | MUL |  |
| created_at | datetime(3) | NO |  |  |
| updated_at | datetime(3) | NO |  |  |
| published_at | datetime(3) | YES | MUL |  |
| public_updated_at | datetime(3) | YES |  |  |

## transparency_revisions

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| report_id | int(10) unsigned | NO | MUL |  |
| action | enum('Published','Updated','Unpublished') | NO |  |  |
| note | text | NO |  |  |
| snapshot_json | longtext | NO |  |  |
| changed_by | int(10) unsigned | NO | MUL |  |
| created_at | datetime(3) | NO |  |  |

## users

| Column | Type | Nullable | Key | Extra |
|---|---|---|---|---|
| id | int(10) unsigned | NO | PRI | auto_increment |
| google_id | varchar(191) | YES | UNI |  |
| name | varchar(200) | NO |  |  |
| email | varchar(254) | NO | UNI |  |
| password_hash | varchar(255) | YES |  |  |
| must_change_password | tinyint(1) | NO |  |  |
| avatar_url | varchar(2048) | YES |  |  |
| role | enum('student','admin','security') | NO |  |  |
| created_at | datetime | NO |  |  |
| updated_at | datetime | NO |  | on update current_timestamp() |
| email_verified_at | datetime(3) | YES |  |  |
| password_verified_at | datetime(3) | YES |  |  |
| session_version | int(10) unsigned | NO |  |  |
| legacy_active | tinyint(1) | NO |  |  |
| affiliation | enum('Student','Faculty','Staff','Visitor') | YES |  |  |
| affiliation_email | varchar(254) | YES |  |  |

## Foreign keys

| Child column | Referenced column |
|---|---|
| account_action_tokens.user_id | users.id |
| comment_moderation.reviewed_by | users.id |
| comment_moderation.comment_id | feedback_comments.id |
| comment_moderation_history.actor_id | users.id |
| comment_moderation_history.comment_id | feedback_comments.id |
| comment_reports.comment_id | feedback_comments.id |
| comment_reports.resolved_by | users.id |
| comment_reports.reporter_id | users.id |
| email_verifications.user_id | users.id |
| emergency_history.report_id | emergency_reports.id |
| emergency_history.actor_id | users.id |
| emergency_reports.reporter_id | users.id |
| emergency_reports.acknowledged_by | users.id |
| emergency_settings.updated_by | users.id |
| emergency_settings_history.actor_id | users.id |
| feedback.user_id | users.id |
| feedback.category_id | categories.id |
| feedback_comments.feedback_id | feedback.id |
| feedback_comments.user_id | users.id |
| feedback_email_attempts.notification_id | feedback_email_outbox.id |
| feedback_email_outbox.history_id | feedback_status_history.id |
| feedback_email_outbox.feedback_id | feedback.id |
| feedback_email_retries.notification_id | feedback_email_outbox.id |
| feedback_email_retries.requested_by | users.id |
| feedback_notifications.user_id | users.id |
| feedback_notifications.feedback_id | feedback.id |
| feedback_notifications.support_ticket_id | support_tickets.id |
| feedback_reactions.feedback_id | feedback.id |
| feedback_reactions.user_id | users.id |
| feedback_responses.feedback_id | feedback.id |
| feedback_responses.admin_id | users.id |
| feedback_status_history.changed_by | users.id |
| feedback_status_history.feedback_id | feedback.id |
| support_history.ticket_id | support_tickets.id |
| support_history.actor_id | users.id |
| support_messages.ticket_id | support_tickets.id |
| support_messages.sender_id | users.id |
| support_tickets.user_id | users.id |
| transparency_evidence.report_id | transparency_reports.id |
| transparency_reports.updated_by | users.id |
| transparency_reports.created_by | users.id |
| transparency_revisions.report_id | transparency_reports.id |
| transparency_revisions.changed_by | users.id |