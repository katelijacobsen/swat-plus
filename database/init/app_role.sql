\set app_password `cat /run/secrets/app_db_password`

SELECT :'app_password' = '' AS mangler_password \gset
\if :mangler_password
    DO $$ BEGIN RAISE EXCEPTION 'Secret app_db_password missing or is empty'; END $$;
\endif


SELECT NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'swat_app') AS opret_rolle \gset
\if :opret_rolle
CREATE ROLE swat_app LOGIN PASSWORD :'app_password';
\endif
