#!/bin/bash

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🚀 Début du déploiement du backend...${NC}"

# Variables
PROJECT_DIR="/home/lucas/projets/tsarasoa/backend"
CONTAINER_NAME="backend-app"
IMAGE_NAME="tsarasoa-backend"
PORT=5000

# Aller dans le dossier du projet
cd $PROJECT_DIR || { echo -e "${RED}❌ Dossier introuvable: $PROJECT_DIR${NC}"; exit 1; }

# Vérifier que le Dockerfile existe
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}❌ Dockerfile introuvable dans $PROJECT_DIR${NC}"
    echo -e "${BLUE}📁 Contenu du dossier:${NC}"
    ls -la
    exit 1
fi

# Arrêter et supprimer l'ancien conteneur s'il existe
echo -e "${BLUE}🛑 Arrêt de l'ancien conteneur...${NC}"
docker stop $CONTAINER_NAME 2>/dev/null && echo -e "${GREEN}✓ Conteneur arrêté${NC}" || echo -e "${BLUE}ℹ Aucun conteneur à arrêter${NC}"
docker rm $CONTAINER_NAME 2>/dev/null && echo -e "${GREEN}✓ Conteneur supprimé${NC}" || echo -e "${BLUE}ℹ Aucun conteneur à supprimer${NC}"

# Supprimer l'ancienne image
echo -e "${BLUE}🗑️  Suppression de l'ancienne image...${NC}"
docker rmi $IMAGE_NAME 2>/dev/null && echo -e "${GREEN}✓ Image supprimée${NC}" || echo -e "${BLUE}ℹ Aucune image à supprimer${NC}"

# Construire la nouvelle image
echo -e "${BLUE}🔨 Construction de la nouvelle image Docker...${NC}"
docker build -t $IMAGE_NAME .

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erreur lors de la construction de l'image${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Image construite avec succès${NC}"

# Lancer le nouveau conteneur
echo -e "${BLUE}🚢 Lancement du nouveau conteneur...${NC}"
docker run -d \
    --name $CONTAINER_NAME \
    --restart unless-stopped \
    -p $PORT:5000 \
    $IMAGE_NAME

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erreur lors du lancement du conteneur${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Conteneur lancé avec succès${NC}"

# Attendre que le conteneur démarre
echo -e "${BLUE}⏳ Attente du démarrage du conteneur...${NC}"
sleep 3

# Vérifier que le conteneur tourne
if docker ps | grep -q $CONTAINER_NAME; then
    echo -e "${GREEN}✓ Conteneur en cours d'exécution${NC}"
else
    echo -e "${RED}❌ Le conteneur ne démarre pas${NC}"
    echo -e "${BLUE}📋 Logs:${NC}"
    docker logs $CONTAINER_NAME
    exit 1
fi

# Nettoyer les images inutilisées
echo -e "${BLUE}🧹 Nettoyage des images inutilisées...${NC}"
docker image prune -f > /dev/null 2>&1

echo ""
echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ Déploiement terminé avec succès ! ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo -e "${GREEN}🌐 Backend accessible sur http://206.183.129.92:$PORT${NC}"
echo ""

# Afficher les logs du conteneur
echo -e "${BLUE}📋 Derniers logs du conteneur:${NC}"
docker logs --tail 20 $CONTAINER_NAME