-- Step 1 of 3. Run once, by the server administrator, connected to the shop database.
-- Creates two roles, neither of them a superuser:
--   amperfume_owner  owns the tables. Used by a person, only to change the schema.
--   amperfume_app    the only role the API uses. Reads and writes rows, nothing else.
-- The passwords come from the environment, never from this file:
--   DB_OWNER_PASSWORD and DB_APP_PASSWORD
\set ON_ERROR_STOP on
\getenv owner_password DB_OWNER_PASSWORD
\getenv app_password DB_APP_PASSWORD
\if :{?owner_password}
\else
  \warn 'DB_OWNER_PASSWORD is not set'
  SELECT 1/0 AS missing_owner_password;
\endif
\if :{?app_password}
\else
  \warn 'DB_APP_PASSWORD is not set'
  SELECT 1/0 AS missing_app_password;
\endif

BEGIN;
-- Keep the passwords below out of the server log. Only a superuser may do this: on a managed
-- server, check that statement logging is off, or change both passwords afterwards with \password.
SELECT rolsuper AS is_superuser FROM pg_roles WHERE rolname = current_user \gset
\if :is_superuser
  SET LOCAL log_statement = 'none';
  SET LOCAL log_min_error_statement = 'panic';
  SET LOCAL log_min_duration_statement = -1;
\endif

SELECT length(:'owner_password') >= 16 AND length(:'app_password') >= 16
       AND :'owner_password' <> :'app_password' AS passwords_ok \gset
\if :passwords_ok
\else
  \warn 'Use two different passwords of at least 16 characters'
  SELECT 1/0 AS weak_password;
\endif

CREATE ROLE amperfume_owner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
    CONNECTION LIMIT 3 PASSWORD :'owner_password';
CREATE ROLE amperfume_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
    CONNECTION LIMIT 30 PASSWORD :'app_password';

ALTER ROLE amperfume_app SET search_path = public;
ALTER ROLE amperfume_app SET statement_timeout = '15s';
ALTER ROLE amperfume_app SET lock_timeout = '5s';
ALTER ROLE amperfume_app SET idle_in_transaction_session_timeout = '30s';

-- By default every role on the server may connect and create temporary tables.
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database()) \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO amperfume_owner, amperfume_app', current_database()) \gexec

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO amperfume_owner;
GRANT USAGE ON SCHEMA public TO amperfume_app;
COMMIT;
