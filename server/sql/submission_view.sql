CREATE OR REPLACE VIEW submission_summary AS
SELECT s.submission_id, s.title, s.description, s.submitted_by AS account_id,
    s.submitted_time AS submitted_at, s.moderation_status AS review_status,
    s.declined_reason AS submission_decline_reason,
    CASE WHEN c.submission_id IS NOT NULL THEN 'Complaint'
         WHEN g.submission_id IS NOT NULL THEN 'Suggestion'
         WHEN f.submission_id IS NOT NULL THEN 'Feedback' END AS submission_type,
    coalesce(c.category,g.category) AS category,
    p.request_id IS NOT NULL AS public_requested,
    nullif(p.publicity_status,'Pending') AS publicity_decision,
    p.decision_reason AS publicity_decline_reason,
    CASE WHEN s.availability_status = 'Public' AND s.moderation_status = 'Approved'
        AND (p.publicity_status = 'Approved' OR f.submission_id IS NOT NULL) THEN s.approved_time END AS published_at,
    CASE WHEN s.moderation_status='Approved' THEN coalesce((
        SELECT h.status FROM status_history h WHERE h.submission_id=s.submission_id
        AND h.status IN ('In Progress','Solved','Noted','Closed','Completed','Resolved')
        ORDER BY h.changed_time DESC NULLS LAST, h.history_id DESC LIMIT 1
    ),'Pending') END AS processing_status, c.resolution_details, c.priority,
    media.first_image, coalesce(media.image_count, 0) AS image_count,
    CASE WHEN s.availability_status = 'Public' AND s.moderation_status = 'Approved' AND f.submission_id IS NOT NULL THEN (
        SELECT json_build_array(
            count(*) FILTER (WHERE lower(btrim(reaction_type)) IN ('like', '👍')),
            count(*) FILTER (WHERE lower(btrim(reaction_type)) IN ('love', '❤', '❤️', '♥', '♥️')),
            count(*) FILTER (WHERE lower(btrim(reaction_type)) IN ('support', '🤝')),
            count(*) FILTER (WHERE lower(btrim(reaction_type)) IN ('celebrate', '🎉')))
        FROM reaction WHERE feedback_id = f.submission_id
    ) END AS reactions,
    CASE WHEN s.availability_status = 'Public' AND s.moderation_status = 'Approved'
        AND c.submission_id IS NOT NULL THEN (
        SELECT json_build_object(
            'agree', count(*) FILTER (WHERE lower(btrim(agreement_type)) = 'agree'),
            'disagree', count(*) FILTER (WHERE lower(btrim(agreement_type)) = 'disagree'))
        FROM agreement WHERE complaint_id = c.submission_id
    ) END AS votes
FROM submission s
LEFT JOIN complaint c USING (submission_id)
LEFT JOIN suggestion g USING (submission_id)
LEFT JOIN feedback f USING (submission_id)
LEFT JOIN LATERAL (SELECT request_id, publicity_status, decision_reason FROM publicity_request
    WHERE complaint_id = c.submission_id OR suggestion_id = g.submission_id ORDER BY request_id DESC LIMIT 1) p ON true
LEFT JOIN LATERAL (
    SELECT btrim(attachment_path) AS first_image, count(*) OVER ()::int AS image_count
    FROM attachment
    WHERE submission_id = s.submission_id AND nullif(btrim(attachment_path), '') IS NOT NULL
    ORDER BY attachment_id LIMIT 1
) media ON true;
