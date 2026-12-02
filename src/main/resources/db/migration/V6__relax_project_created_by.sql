-- V6: Relax not-null constraint on projects.created_by so new projects can be created without requiring an explicit user session
ALTER TABLE projects ALTER COLUMN created_by DROP NOT NULL;
