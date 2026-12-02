INSERT INTO normal_user SELECT DISTINCT account_id FROM legacy_domain.submission ON CONFLICT DO NOTHING;

INSERT INTO submission (submission_id, title, description, submitted_time, moderation_status,
    declined_reason, approved_time, availability_status, submitted_by)
SELECT submission_id, title, description, submitted_at, review_status, submission_decline_reason,
    published_at, CASE WHEN submission_type = 'Complaint' AND public_requested AND review_status = 'Approved'
    AND publicity_decision = 'Approved' AND published_at IS NOT NULL THEN 'Public' ELSE 'Private' END, account_id
FROM legacy_domain.submission;

INSERT INTO complaint (submission_id, category)
SELECT submission_id, category FROM legacy_domain.submission WHERE submission_type = 'Complaint';
INSERT INTO suggestion (submission_id, category)
SELECT submission_id, category FROM legacy_domain.submission WHERE submission_type = 'Suggestion';
INSERT INTO feedback (submission_id)
SELECT submission_id FROM legacy_domain.submission WHERE submission_type = 'Feedback';
INSERT INTO attachment (submission_id, attachment_path)
SELECT submission_id, unnest(images) FROM legacy_domain.submission;
INSERT INTO publicity_request (complaint_id, publicity_status, decision_reason)
SELECT submission_id, coalesce(publicity_decision, 'Pending'), publicity_decline_reason
FROM legacy_domain.submission WHERE submission_type = 'Complaint' AND public_requested;

INSERT INTO announcement (announcement_id,title,description,image_path,created_time,availability_status)
SELECT announcement_id,title,description,image_url,published_at,
    CASE WHEN published_at IS NULL THEN 'Draft' ELSE 'Published' END
FROM legacy_domain.announcement WHERE kind = 'announcement';
INSERT INTO notice (notice_id,title,description,image_path,created_time,availability_status)
SELECT announcement_id,title,description,image_url,published_at,
    CASE WHEN published_at IS NULL THEN 'Draft' ELSE 'Published' END
FROM legacy_domain.announcement WHERE kind = 'notice';

SELECT setval(pg_get_serial_sequence('submission','submission_id'),coalesce(max(submission_id),1),count(*) > 0) FROM submission;
SELECT setval(pg_get_serial_sequence('announcement','announcement_id'),coalesce(max(announcement_id),1),count(*) > 0) FROM announcement;
SELECT setval(pg_get_serial_sequence('notice','notice_id'),coalesce(max(notice_id),1),count(*) > 0) FROM notice;
