#!/bin/bash
# Sauvegarder les variables Docker dans un fichier lisible par cron

cat > /backup.env << EOF
MYSQL_HOST=${MYSQL_HOST:-mysql}
MYSQL_PORT=${MYSQL_PORT:-3306}
MYSQL_USER=${MYSQL_USER:-tsarasoa_user}
MYSQL_PASSWORD=${MYSQL_PASSWORD}
MYSQL_DATABASE=${MYSQL_DATABASE:-tsarasoa_lodge}
RETENTION_DAYS=${RETENTION_DAYS:-7}
EOF

chmod 600 /backup.env

# Vérifier que les variables sont bien écrites
echo "✅ Contenu de /backup.env :"
cat /backup.env

echo "✅ Démarrage de crond..."
exec crond -n
