BEGIN;

ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS owner_id integer REFERENCES users (id);

CREATE INDEX IF NOT EXISTS ix_projects_owner_id ON projects (owner_id);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM projects WHERE owner_id IS NULL) THEN
        ALTER TABLE projects ALTER COLUMN owner_id SET NOT NULL;
    END IF;
END;
$$;

COMMIT;
