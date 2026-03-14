#!/bin/bash
# =================================================================
#  Backup automatique MySQL — tsarasoa_lodge
#  Conteneur : tsarasoa_backup
#  Cible      : conteneur tsarasoa_mysql (réseau Docker interne)
# =================================================================

set -euo pipefail

if [[ -f /backup.env ]]; then
  source /backup.env
fi

# ── Configuration ─────────────────────────────────────────────────
MYSQL_HOST="${MYSQL_HOST:-mysql}"
MYSQL_PORT="${MYSQL_PORT:-3306}"
MYSQL_USER="${MYSQL_USER}"
MYSQL_PASSWORD="${MYSQL_PASSWORD}"
MYSQL_DATABASE="${MYSQL_DATABASE}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"

BACKUP_DIR="/backups"
DATE=$(date +"%Y-%m-%d_%Hh%M")
BACKUP_FILE="${BACKUP_DIR}/backup_${MYSQL_DATABASE}_${DATE}.sql.gz"
LOG_FILE="${BACKUP_DIR}/backup.log"

# ── Fonctions ─────────────────────────────────────────────────────
log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# ── Attente que MySQL soit disponible ─────────────────────────────
log "================================================="
log " DÉBUT BACKUP — $MYSQL_DATABASE — $DATE"
log "================================================="

log "Vérification connexion MySQL ($MYSQL_HOST:$MYSQL_PORT)..."
for i in {1..10}; do
  if mysqladmin ping \
      -h "$MYSQL_HOST" \
      -P "$MYSQL_PORT" \
      -u "$MYSQL_USER" \
      -p"$MYSQL_PASSWORD" \
      --silent 2>/dev/null; then
    log "✅ Connexion MySQL OK"
    break
  fi
  log "⏳ Tentative $i/10 — attente 5s..."
  sleep 5
  if [[ $i -eq 10 ]]; then
    log "❌ ERREUR : Impossible de contacter MySQL — backup annulé"
    exit 1
  fi
done

# ── Création du dossier backup ─────────────────────────────────────
mkdir -p "$BACKUP_DIR"

# ── Lancement mysqldump ────────────────────────────────────────────
log "Lancement mysqldump..."

mysqldump \
  -h "$MYSQL_HOST" \
  -P "$MYSQL_PORT" \
  -u "$MYSQL_USER" \
  -p"$MYSQL_PASSWORD" \
  --single-transaction \
  --routines \
  --triggers \
  --add-drop-database \
  --no-tablespaces \
  --databases "$MYSQL_DATABASE" \
  2>>"$LOG_FILE" \
| gzip -9 > "$BACKUP_FILE"

# Vérification que mysqldump a réussi
if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
  log "❌ ERREUR : mysqldump a échoué"
  rm -f "$BACKUP_FILE"
  exit 1
fi

# ── Vérification intégrité du fichier produit ─────────────────────
if ! gzip -t "$BACKUP_FILE" 2>/dev/null; then
  log "❌ ERREUR : Fichier backup corrompu !"
  rm -f "$BACKUP_FILE"
  exit 1
fi

BACKUP_SIZE=$(du -sh "$BACKUP_FILE" | cut -f1)
log "✅ Backup créé : $(basename $BACKUP_FILE) ($BACKUP_SIZE)"

# ── Génération checksum SHA256 ─────────────────────────────────────
sha256sum "$BACKUP_FILE" > "${BACKUP_FILE}.sha256"
log "✅ Checksum SHA256 généré"

# ── Upload vers Google Drive ───────────────────────────────────────
GDRIVE_FOLDER="Backups_Tsarasoa"

if command -v rclone &>/dev/null && [[ -f /root/.config/rclone/rclone.conf ]]; then
  log "📤 Upload vers Google Drive..."

  # Créer le dossier si inexistant et uploader
  rclone copy "$BACKUP_FILE" "gdrive:${GDRIVE_FOLDER}" \
    --config /root/.config/rclone/rclone.conf \
    2>>"$LOG_FILE"

  rclone copy "${BACKUP_FILE}.sha256" "gdrive:${GDRIVE_FOLDER}" \
    --config /root/.config/rclone/rclone.conf \
    2>>"$LOG_FILE"

  log "✅ Upload Google Drive réussi : ${GDRIVE_FOLDER}/$(basename $BACKUP_FILE)"

  # Supprimer les anciens fichiers sur Drive (garder 30 jours)
  rclone delete "gdrive:${GDRIVE_FOLDER}" \
    --config /root/.config/rclone/rclone.conf \
    --min-age 30d \
    2>>"$LOG_FILE"

  log "🗑️  Anciens backups Drive (>30j) nettoyés"
else
  log "⚠️  rclone non configuré — upload Google Drive ignoré"
fi

# ── Rotation : suppression des anciens fichiers ────────────────────
log "Rotation : suppression des backups > ${RETENTION_DAYS} jours..."
find "$BACKUP_DIR" -name "backup_*.sql.gz*" -mtime "+${RETENTION_DAYS}" -delete

REMAINING=$(ls -1 "$BACKUP_DIR"/backup_*.sql.gz 2>/dev/null | wc -l)
log "📦 Backups locaux conservés : $REMAINING fichier(s)"

log "================================================="
log " BACKUP TERMINÉ AVEC SUCCÈS — $BACKUP_SIZE"
log "================================================="
exit 0
