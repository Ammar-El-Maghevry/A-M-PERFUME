#!/usr/bin/env bash
# Restores a backup made by backup.sh into an EMPTY database.
#
#   PGHOST=... PGPORT=... PGUSER=... PGDATABASE=empty_db BACKUP_PASSPHRASE_FILE=/path/to/file ./restore.sh backup.dump.gpg
#
# It never drops or overwrites anything: it refuses a database that already has tables, and a restore that fails half
# way leaves the database as it was. The backup is checked in full before the database is touched.
set -euo pipefail

backup=${1:?Give the backup file}
: "${PGDATABASE:?Set PGDATABASE to the empty database to fill}"
: "${BACKUP_PASSPHRASE_FILE:?Set BACKUP_PASSPHRASE_FILE}"

decrypt() {
  gpg --batch --quiet --no-symkey-cache --pinentry-mode loopback --passphrase-file "$BACKUP_PASSPHRASE_FILE" --decrypt "$backup"
}

decrypt > /dev/null || { echo "The backup is damaged or the passphrase is wrong. Nothing was changed." >&2; exit 1; }

tables=$(psql -X -At -v ON_ERROR_STOP=1 -c "select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind in ('r','p','v','m','S') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_toast%'")
[ "$tables" = 0 ] || { echo "The database $PGDATABASE is not empty. Create a new empty one. Nothing was changed." >&2; exit 1; }

decrypt | pg_restore --dbname="$PGDATABASE" --no-owner --no-privileges --exit-on-error --single-transaction
psql -X -q -v ON_ERROR_STOP=1 -c 'analyze'
echo "Restored into $PGDATABASE."
