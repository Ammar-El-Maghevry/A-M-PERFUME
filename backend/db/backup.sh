#!/usr/bin/env bash
# Encrypted backup of the store's Postgres database.
#
#   PGHOST=... PGPORT=... PGUSER=... PGDATABASE=... BACKUP_PASSPHRASE_FILE=/path/to/file ./backup.sh /path/to/folder
#
# Put the database password in ~/.pgpass or PGPASSFILE, never on the command line. pg_dump must be the server's major
# version or newer. The data goes straight from pg_dump to gpg, so an unencrypted copy never touches the disk.
set -euo pipefail
umask 077

folder=${1:?Give the folder for the backup}
: "${PGDATABASE:?Set PGDATABASE}"
: "${BACKUP_PASSPHRASE_FILE:?Set BACKUP_PASSPHRASE_FILE}"
[ -s "$BACKUP_PASSPHRASE_FILE" ] || { echo "The passphrase file is missing or empty." >&2; exit 1; }
[ -d "$folder" ] || { echo "The folder does not exist: $folder" >&2; exit 1; }

file="$folder/amperfume-$(date -u +%Y%m%dT%H%M%SZ).dump.gpg"
partial="$file.partial"
trap 'rm -f -- "$partial"' EXIT

pg_dump --format=custom --no-owner --no-privileges |
  gpg --batch --quiet --no-symkey-cache --pinentry-mode loopback --passphrase-file "$BACKUP_PASSPHRASE_FILE" \
      --symmetric --cipher-algo AES256 --output "$partial"

mv -n -- "$partial" "$file"
[ ! -e "$partial" ] || { echo "A backup with this name already exists: $file" >&2; exit 1; }
echo "$file"
