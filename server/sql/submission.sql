CREATE TABLE IF NOT EXISTS submission (
    submission_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id integer NOT NULL REFERENCES account(acc_id),
    submission_type text NOT NULL CHECK (submission_type IN ('Complaint', 'Feedback', 'Suggestion')),
    title text NOT NULL CHECK (btrim(title) <> ''),
    description text NOT NULL CHECK (btrim(description) <> ''),
    submitted_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz
);

ALTER TABLE submission
    ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Other'
        CHECK (category IN ('Academic Services', 'Facilities and Maintenance', 'IT Services', 'Student Services', 'Other')),
    ADD COLUMN IF NOT EXISTS public_requested boolean,
    ADD COLUMN IF NOT EXISTS images text[] NOT NULL DEFAULT '{}' CHECK (cardinality(images) <= 3);

-- Existing public cards already received approval.
UPDATE submission SET public_requested = (published_at IS NOT NULL) WHERE public_requested IS NULL;
ALTER TABLE submission ALTER COLUMN public_requested SET DEFAULT false,
    ALTER COLUMN public_requested SET NOT NULL;
