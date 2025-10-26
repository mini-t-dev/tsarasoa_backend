#!/bin/bash

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}╔════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  🔧 Script de récupération et sécurisation    ║${NC}"
echo -e "${BLUE}║     Base de données Tsarasoa                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════╝${NC}"
echo ""

PROJECT_DIR="/home/lucas/projets/tsarasoa/backend"
cd $PROJECT_DIR || { echo -e "${RED}❌ Dossier introuvable${NC}"; exit 1; }

# 1. Vérifier si des conteneurs existent
echo -e "${YELLOW}📋 Étape 1: Vérification des conteneurs existants${NC}"
if docker ps -a | grep -q "tsarasoa_mysql\|tsarasoa_backend"; then
    echo -e "${BLUE}Arrêt et suppression des anciens conteneurs...${NC}"
    docker-compose down
    sleep 2
fi

# 2. Sauvegarder les données existantes si possible
echo -e "${YELLOW}📋 Étape 2: Vérification du volume existant${NC}"
if docker volume ls | grep -q "tsarasoa_db_data"; then
    echo -e "${RED}⚠️  Un volume existe déjà (potentiellement compromis)${NC}"
    read -p "Voulez-vous le supprimer et repartir de zéro ? (o/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Oo]$ ]]; then
        echo -e "${BLUE}Suppression du volume compromis...${NC}"
        docker volume rm backend_tsarasoa_db_data 2>/dev/null || true
        echo -e "${GREEN}✓ Volume supprimé${NC}"
    else
        echo -e "${YELLOW}⚠️  Conservation du volume existant${NC}"
    fi
fi

# 3. Vérifier le pare-feu
echo -e "${YELLOW}📋 Étape 3: Vérification de la sécurité du port 3306${NC}"
if ss -tlnp | grep -q ":3306"; then
    echo -e "${RED}⚠️  Le port 3306 est exposé !${NC}"
    echo -e "${BLUE}Vérification des règles du pare-feu...${NC}"
    
    if command -v firewall-cmd &> /dev/null; then
        echo -e "${BLUE}Blocage du port 3306 avec firewalld...${NC}"
        sudo firewall-cmd --permanent --remove-port=3306/tcp 2>/dev/null || true
        sudo firewall-cmd --reload
    elif command -v ufw &> /dev/null; then
        echo -e "${BLUE}Blocage du port 3306 avec ufw...${NC}"
        sudo ufw deny 3306/tcp
    else
        echo -e "${YELLOW}⚠️  Aucun pare-feu détecté. Installez ufw ou firewalld${NC}"
    fi
fi

# 4. Créer le fichier .env s'il n'existe pas
echo -e "${YELLOW}📋 Étape 4: Configuration des variables d'environnement${NC}"
if [ ! -f ".env" ]; then
    echo -e "${BLUE}Création du fichier .env...${NC}"
    cat > .env << 'EOF'
# Mots de passe MySQL (CHANGEZ-LES !)
MYSQL_ROOT_PASSWORD=VotreMotDePasseRootSecurise2024!
MYSQL_PASSWORD=VotreMotDePasseSecurise2024!

# JWT
JWT_SECRET=votre_cle_jwt_super_secrete_a_changer

# Environment
NODE_ENV=production
EOF
    echo -e "${GREEN}✓ Fichier .env créé${NC}"
    echo -e "${RED}⚠️  IMPORTANT: Modifiez les mots de passe dans .env !${NC}"
else
    echo -e "${GREEN}✓ Fichier .env existe déjà${NC}"
fi

# 5. Mettre à jour le docker-compose.yml
echo -e "${YELLOW}📋 Étape 5: Sauvegarde et mise à jour de docker-compose.yml${NC}"
if [ -f "docker-compose.yml" ]; then
    cp docker-compose.yml docker-compose.yml.backup
    echo -e "${GREEN}✓ Sauvegarde créée: docker-compose.yml.backup${NC}"
fi

# 6. Reconstruire tout
echo -e "${YELLOW}📋 Étape 6: Reconstruction des conteneurs${NC}"
echo -e "${BLUE}Reconstruction de l'image backend...${NC}"
docker-compose build --no-cache

echo -e "${BLUE}Démarrage des services...${NC}"
docker-compose up -d

# 7. Attendre que MySQL soit prêt
echo -e "${YELLOW}📋 Étape 7: Attente du démarrage de MySQL${NC}"
echo -e "${BLUE}Cela peut prendre jusqu'à 30 secondes...${NC}"
for i in {1..30}; do
    if docker exec tsarasoa_mysql mysqladmin ping -h localhost --silent 2>/dev/null; then
        echo -e "${GREEN}✓ MySQL est prêt !${NC}"
        break
    fi
    echo -n "."
    sleep 1
done
echo ""

# 8. Vérifier que la base existe
echo -e "${YELLOW}📋 Étape 8: Vérification de la base de données${NC}"
if docker exec tsarasoa_mysql mysql -utsarasoa_user -p${MYSQL_PASSWORD:-VotreMotDePasseSecurise2024!} -e "SHOW DATABASES LIKE 'tsarasoa_lodge';" 2>/dev/null | grep -q "tsarasoa_lodge"; then
    echo -e "${GREEN}✓ Base de données tsarasoa_lodge existe${NC}"
else
    echo -e "${RED}❌ Base de données non trouvée, recréation...${NC}"
    docker exec tsarasoa_mysql mysql -uroot -p${MYSQL_ROOT_PASSWORD:-VotreMotDePasseRootSecurise2024!} < mysql/init/01-init.sql
fi

# 9. Vérifications finales
echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  📊 Vérifications finales                      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}Conteneurs actifs:${NC}"
docker ps --filter "name=tsarasoa" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo -e "\n${YELLOW}Bases de données:${NC}"
docker exec tsarasoa_mysql mysql -uroot -p${MYSQL_ROOT_PASSWORD:-VotreMotDePasseRootSecurise2024!} -e "SHOW DATABASES;" 2>/dev/null

echo -e "\n${YELLOW}Derniers logs du backend:${NC}"
docker logs tsarasoa_backend --tail 10

# 10. Instructions finales
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ Configuration terminée !                   ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📝 Actions importantes à faire maintenant:${NC}"
echo -e "1. ${BLUE}Modifiez les mots de passe dans .env${NC}"
echo -e "2. ${BLUE}Redémarrez les conteneurs: docker-compose restart${NC}"
echo -e "3. ${BLUE}Vérifiez que le port 3306 n'est PAS accessible depuis l'extérieur${NC}"
echo -e "4. ${BLUE}Configurez votre pare-feu VPS pour bloquer le port 3306${NC}"
echo ""
echo -e "${YELLOW}🔍 Commandes utiles:${NC}"
echo -e "- Logs backend: ${BLUE}docker logs -f tsarasoa_backend${NC}"
echo -e "- Logs MySQL: ${BLUE}docker logs -f tsarasoa_mysql${NC}"
echo -e "- Accès MySQL: ${BLUE}docker exec -it tsarasoa_mysql mysql -utsarasoa_user -p${NC}"
echo -e "- Redémarrer: ${BLUE}docker-compose restart${NC}"
echo ""