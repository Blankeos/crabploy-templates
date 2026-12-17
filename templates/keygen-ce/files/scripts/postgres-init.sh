#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SQL
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=app_password="$KEYGEN_DB_PASSWORD" <<'SQL'
CREATE ROLE keygen LOGIN PASSWORD :'app_password';
ALTER DATABASE keygen OWNER TO keygen;
ALTER SCHEMA public OWNER TO keygen;
SQL
