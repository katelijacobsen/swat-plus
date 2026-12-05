-- App-rollen: den bruger, backend logger ind med.
-- Den får kun de rettigheder, som endpoints bruger i dag.
-- Filen kan køres igen, fx efter 01_schema.sql har genskabt tabellerne.

-- Læs password fra Docker secret. psql fjerner selv linjeskiftet til sidst
\set app_password `cat /run/secrets/app_db_password`

-- Stop med en fejl, hvis secret mangler eller er tom (ellers får rollen intet password)
SELECT :'app_password' = '' AS mangler_password \gset
\if :mangler_password
    DO $$ BEGIN RAISE EXCEPTION 'Secret app_db_password mangler eller er tom'; END $$;
\endif

-- Opret kun rollen, hvis den ikke findes i forvejen.
-- LOGIN = må logge ind. Resten er standard: ikke superuser, må ikke lave databaser eller roller
SELECT NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'swat_app') AS opret_rolle \gset
\if :opret_rolle
    CREATE ROLE swat_app LOGIN PASSWORD :'app_password';
\endif

-- GET, POST og PATCH. DELETE er en soft delete (UPDATE af deleted_at), så ingen DELETE-rettighed.
-- Rollen er en enum-kolonne i users, så der er ingen roles-tabel at give adgang til.
-- Rettigheder hører til tabellen: når 01_schema.sql genskaber users, skal denne linje køres igen
GRANT SELECT, INSERT, UPDATE ON users TO swat_app;
