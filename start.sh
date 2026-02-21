#!/bin/bash
set -e

echo "🚀 Démarrage de l'écosystème dApp Microservices..."

# 1. Démarrer le noeud Hardhat en arrière-plan
echo "⛓️ Lancement du noeud Hardhat..."
cd /app/smart-contracts
npx hardhat node --hostname 0.0.0.0 &
sleep 8

# 2. Déployer les contrats
echo "📜 Déploiement des smart contracts..."
cd /app/smart-contracts
npx hardhat run scripts/deploy.js --network localhost || echo "⚠️ Déploiement échoué, on continue quand même"

# 3. Démarrer les microservices
echo "🔐 Démarrage du service d'authentification..."
cd /app/services/auth-service && node index.js &

echo "💸 Démarrage du service de transactions..."
cd /app/services/transaction-service && node index.js &

echo "📡 Démarrage de l'indexeur d'événements..."
cd /app/services/event-indexer && node index.js &

echo "🔒 Démarrage du service d'audit IA..."
cd /app/services/audit-service && node index.js &

# 4. Démarrer le frontend
echo "🎨 Démarrage du frontend React..."
cd /app/frontend && npx vite --host 0.0.0.0 --port 3000 &

sleep 3

# 5. Démarrer Nginx en premier plan (le processus principal)
echo "🌐 Démarrage de Nginx (reverse proxy sur le port 7860)..."
nginx -g 'daemon off;'
