-- =====================================================================
-- SWAT+ — lookup data (run after 01_schema.sql)
-- Roles and statuses are enum types in 01_schema.sql, so only
-- competences are seeded here.
-- No personal data here: users are created by the app / the admin.
-- =====================================================================

BEGIN;

-- Competences named in the scenario
INSERT INTO competences (title) VALUES
  ('Coding'), ('Design'), ('Git'), ('Figma'), ('VS Code');

COMMIT;
