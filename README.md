# dApp Blockchain avec Architecture Microservices

**Projet perso  Euloge Junior Mabiala  ESIEA 3A (2023-2024)**

---

## C'est quoi ce projet ?

En gros j'avais envie de comprendre comment la blockchain marche vraiment, pas juste la théorie. J'avais vu des trucs sur Solidity dans des vidéos YouTube et je voulais me lancer. Donc j'ai créé un système de vote décentralisé où :

- Les votes sont stockés sur la blockchain (immuables, publics)
- Les votants ont besoin de tokens ELG pour participer
- Tout passe par des microservices que j'ai fait tourner avec Docker

J'ai aussi ajouté un **service d'audit de sécurité** qui utilise l'API Hugging Face (Mistral-7B) pour analyser les smart contracts, et un **chatbot IA** pour poser des questions sur Solidity directement dans l'interface. C'était clairement la partie la plus fun à coder.

---

## Comment ça marche (vue d'ensemble)

```
Navigateur (React)
      
       Auth Service     :3001   génère un JWT à partir du wallet
       Transaction Svc  :3002   lit/envoie des txs sur la blockchain
       Event Indexer    :3003   écoute les events en WebSocket
       Audit Service    :3004   analyse les contrats avec Hugging Face
                                           
                                    Hardhat Node :8545
                                     VoteToken.sol  (token ERC-20)
                                     Gestionnaire.sol (logique de vote)
```

*J'ai dessiné ça sur papier avant de coder, ça m'a vraiment aidé à pas me perdre.*

---

## Les technos que j'ai utilisées

**Smart contracts** : Solidity 0.8.19 + Hardhat pour compiler et tester localement

**Backend** : Node.js + Express pour les 4 microservices. J'avais regardé des tutos Flask mais finalement j'ai préféré rester sur JS pour être cohérent avec le frontend.

**Frontend** : React 18 + Vite (j'ai switché de Create React App à Vite à mi-projet parce que les builds étaient trop lents)

**IA** : Hugging Face Inference API  j'utilise Zephyr-7B pour le chatbot et Mistral-7B pour l'audit de contrats. C'est open-source donc gratuit avec un compte HF.

**Infra** : Docker Compose pour orchestrer tout. J'ai galéré 2 jours sur la configuration réseau Docker avant de comprendre le truc avec `host.docker.internal`.

---

## Les 4 microservices

### Auth Service (port 3001)
Authentification basée sur l'adresse wallet. L'utilisateur se connecte avec MetaMask, le service génère un JWT. Pas de base de données, on fait confiance au wallet comme identité. C'est une approche que j'ai vue sur un blog Web3 et qui m'a convaincu.

### Transaction Service (port 3002)
C'est le pont entre le frontend et la blockchain. Il gère les lectures de solde, l'envoi de transactions, et l'historique (50+ transactions indexées). J'ai utilisé Web3.js pour l'interaction avec le nœud Hardhat.

### Event Indexer (port 3003)
Il écoute les events du smart contract via WebSocket en temps réel. C'est là que j'ai découvert que HTTP et WebSocket c'est pas du tout pareil  avec HTTP on aurait dû poller toutes les X secondes, avec WebSocket les events arrivent instantanément. Gros gain.

### Audit Service (port 3004)  le truc dont je suis le plus fier
Un service qui envoie le code Solidity à Mistral-7B via l'API Hugging Face pour détecter des vulnérabilités (reentrancy, overflow, problèmes d'access control...). Si l'API HF est down, j'ai fait une analyse statique de secours qui cherche des patterns dangereux dans le code. Ca m'a pris du temps mais le fallback était vraiment nécessaire pour que ca reste utilisable.

Endpoints disponibles :
- `POST /scan`  auditer un contrat qu'on lui envoie
- `GET /scan-all`  scanner tous les `.sol` du projet
- `GET /last-report`  récupérer le dernier rapport

### ChatBot IA (dans le frontend)
Un assistant flottant alimenté par Zephyr-7B-Beta. On peut lui poser des questions sur Solidity, le gas, la sécurité... Il répond en contexte. C'est clairement overkill pour ce projet mais je voulais apprendre à intégrer un LLM dans une appli React.

---

## Lancer le projet

**Prérequis** : Docker + Docker Compose, Node.js 18+, MetaMask

```bash
# 1. Cloner et configurer
git clone <repo> && cd dapp-microservices
cp .env.example .env
# Remplir HF_API_TOKEN dans .env (compte Hugging Face gratuit)

# 2. Lancer tout
docker-compose up --build

# 3. Déployer les contrats (dans un 2ème terminal)
docker-compose exec hardhat-node npx hardhat run scripts/deploy.js --network localhost

# 4. Copier les adresses affichées dans .env, puis relancer
docker-compose restart transaction-service event-indexer audit-service
```

**Connecter MetaMask** : réseau personnalisé -> `http://127.0.0.1:8545`, Chain ID `1337`, importer une clé privée Hardhat depuis la console.

---

## Ce que j'aurais fait différemment

- **MongoDB ou Redis** pour persister les events indexés (là c'est juste en mémoire, tout est perdu au redémarrage)
- **OpenZeppelin** pour le token ERC-20 au lieu de le coder from scratch  j'ai voulu comprendre l'intérieur mais en prod j'utiliserais OZ
- **Plus de tests** sur les smart contracts  j'ai les cas principaux mais pas tous les edge cases, surtout sur le Gestionnaire
- **IPFS** pour stocker les données lourdes hors de la blockchain
- Mieux gérer les clés privées  dans la version actuelle le `transaction-service` les reçoit en clair dans le body, c'est une vraie faille

---

## Les trucs qui m'ont fait galérer

**Le réseau Docker** : `localhost` dans un conteneur != `localhost` sur l'hôte. J'ai perdu 2 jours là-dessus. Solution : `host.docker.internal` + `extra_hosts: host-gateway` dans le compose.

**Les WebSockets avec Web3** : il faut utiliser un `WebsocketProvider` et pas un provider HTTP pour les subscriptions. La doc est pas super claire là-dessus.

**L'async en Solidity** : j'ai essayé de faire un appel HTTP depuis un smart contract au début (pour appeler l'API HF). Evidemment ca marche pas, les contrats sont synchrones et isolés du monde extérieur. Gros moment de compréhension.

**Zephyr vs Mistral** : j'ai testé plusieurs modèles HF avant de trouver les bons. Certains étaient trop lents, d'autres donnaient des réponses pas exploitables pour l'audit. J'ai gardé Zephyr pour le chat (rapide, conversationnel) et Mistral pour l'audit (plus précis sur le code).

---

## Structure du projet

```
dapp-microservices/
 smart-contracts/
    contracts/
       VoteToken.sol       <- token ERC-20 maison
       Gestionnaire.sol    <- logique de vote
    scripts/deploy.js
    hardhat.config.js
 services/
    auth-service/
    transaction-service/
    event-indexer/
    audit-service/          <- le nouveau, avec HF
 frontend/
    src/components/
        Dashboard.jsx
        ChatBot.jsx          <- assistant IA flottant
        ConnectWallet.jsx
        TransactionsList.jsx
 docker-compose.yml
 nginx.conf
 Dockerfile.hf               <- pour déployer sur HF Spaces
 start.sh
 .env.example
```

---

## Déploiement sur Hugging Face Spaces

J'ai configuré le projet pour être déployable sur HF Spaces avec le SDK Docker (port 7860). Il suffit de renommer `Dockerfile.hf` en `Dockerfile` et de push. Nginx sert l'ensemble sur un seul port.

---

*Projet réalisé à l'ESIEA dans le cadre de mon apprentissage perso de la blockchain et du Web3. Stack principale : Solidity, Node.js, React, Hugging Face, Docker.*