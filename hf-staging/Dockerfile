FROM node:18-slim

# On installe Nginx pour le reverse proxy
RUN apt-get update && apt-get install -y nginx && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copie de tous les services
COPY . .

# Installation des dépendances partout (c'est long !)
RUN cd smart-contracts && npm install
RUN cd services/auth-service && npm install
RUN cd services/transaction-service && npm install
RUN cd services/event-indexer && npm install
RUN cd frontend && npm install

# On remplace la config nginx par défaut
COPY nginx.conf /etc/nginx/sites-available/default

# Script de démarrage pour tout lancer en même temps
RUN echo "#!/bin/bash\n\
    cd /app/smart-contracts && npx hardhat node --hostname 0.0.0.0 &\n\
    sleep 5\n\
    cd /app/smart-contracts && npx hardhat run scripts/deploy.js --network localhost\n\
    cd /app/services/auth-service && npm start &\n\
    cd /app/services/transaction-service && npm start &\n\
    cd /app/services/event-indexer && npm start &\n\
    cd /app/frontend && npm run dev -- --host &\n\
    nginx -g 'daemon off;'" > /app/start.sh

RUN chmod +x /app/start.sh

EXPOSE 7860

CMD ["/app/start.sh"]

# TODO: Améliorer ce Dockerfile "monolithe" avec du multi-stage build 
# pour que l'image soit moins lourde ! 
# Là c'est un peu le bordel mais ça devrait marcher sur Hugging Face.
