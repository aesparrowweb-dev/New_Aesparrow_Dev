#!/usr/bin/env bash
# Aesparrow — PostgreSQL backup/restore helper (run on the VPS).
#   ./scripts/backup.sh backup            # dump + gzip to ~/backups, prune >14d
#   ./scripts/backup.sh restore <file>    # restore a .sql.gz into the DB
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] && { set -a; . ./.env; set +a; }
COMPOSE="docker compose"
DIR="${BACKUP_DIR:-$HOME/backups}"; mkdir -p "$DIR"
DB="${POSTGRES_DB:-aesparrow}"; USER="${POSTGRES_USER:-aesparrow}"

case "${1:-}" in
  backup)
    f="$DIR/db-$(date +%F-%H%M).sql.gz"
    $COMPOSE exec -T postgres pg_dump -U "$USER" "$DB" | gzip > "$f"
    echo "wrote $f ($(du -h "$f" | cut -f1))"
    find "$DIR" -name 'db-*.sql.gz' -mtime +14 -delete
    echo "pruned backups older than 14 days"
    ;;
  restore)
    [ -n "${2:-}" ] || { echo "usage: $0 restore <file.sql.gz>"; exit 1; }
    echo "restoring $2 into $DB ..."
    gunzip -c "$2" | $COMPOSE exec -T postgres psql -U "$USER" -d "$DB"
    $COMPOSE restart backend
    echo "restore complete"
    ;;
  full)
    ts=$(date +%F-%H%M); base="$DIR/full-$ts"; mkdir -p "$base"
    echo "PostgreSQL ..."; $COMPOSE exec -T postgres pg_dump -U "$USER" "$DB" | gzip > "$base/db.sql.gz"
    echo "Redis ...";      $COMPOSE exec -T redis redis-cli SAVE >/dev/null 2>&1 || true
    $COMPOSE exec -T redis sh -c 'cat /data/dump.rdb' > "$base/redis-dump.rdb" 2>/dev/null || true
    echo "Uploads ...";    docker run --rm -v aesparrow-code-prod_uploads:/u:ro -v "$base":/b alpine sh -c 'cd /u && tar czf /b/uploads.tar.gz . 2>/dev/null' || echo "  (uploads volume name may differ — adjust)"
    [ -f .env ] && cp .env "$base/env.backup"
    tar czf "$base.tar.gz" -C "$DIR" "full-$ts" && rm -rf "$base"
    echo "wrote $base.tar.gz"
    find "$DIR" -name 'full-*.tar.gz' -mtime +14 -delete
    ;;
  *) echo "usage: $0 {backup|full|restore <file>}"; exit 1 ;;
esac
