CREATE TABLE IF NOT EXISTS announcement (
    announcement_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (btrim(title) <> ''),
    description text NOT NULL CHECK (btrim(description) <> ''),
    image_url text,
    published_at timestamptz
);

ALTER TABLE announcement ADD COLUMN IF NOT EXISTS kind text NOT NULL
    DEFAULT 'announcement' CHECK (kind IN ('announcement', 'notice'));
