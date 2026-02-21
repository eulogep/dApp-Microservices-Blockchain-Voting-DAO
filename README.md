<div align="center">

# dApp Blockchain  Architecture Microservices

**Projet perso  Euloge Junior Mabiala  ESIEA 3A  2023-2024**

![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity)
![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18_+_Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![HuggingFace](https://img.shields.io/badge/Hugging_Face-Mistral_+_Zephyr-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)

</div>

---

## C'est quoi ce projet ?

En gros j'avais envie de comprendre comment la blockchain marche vraiment, pas juste la théorie. J'avais vu des trucs sur Solidity dans des vidéos YouTube et je voulais me lancer. Donc j'ai créé un **système de vote décentralisé** où :

-  Les votes sont stockés sur la blockchain (immuables, publics)
-  Les votants ont besoin de tokens **ELG** pour participer
-  Tout passe par des microservices que j'ai fait tourner avec Docker

J'ai aussi ajouté un **service d'audit de sécurité** (Mistral-7B via Hugging Face) pour analyser les smart contracts, et un **chatbot IA** pour poser des questions sur Solidity directement dans l'interface. C'était clairement la partie la plus fun à coder.

---

## Comment ça marche

```
Navigateur (React + Vite)
      
        Auth Service       :3001    JWT depuis le wallet MetaMask
        Transaction Svc    :3002    lecture/envoi de txs blockchain
        Event Indexer      :3003    events en temps réel (WebSocket)
        Audit Service      :3004    analyse IA des smart contracts
                                                
                                        Hardhat Node :8545
                                         VoteToken.sol     (ERC-20)
                                         Gestionnaire.sol  (vote)
```

> *J'ai dessiné ça sur papier avant de coder, ça m'a vraiment aidé à pas me perdre.*

---

## Stack technique

| Couche | Technologie |
|---|---|
|  Smart Contracts | Solidity 0.8.19 + Hardhat |
|  Backend | Node.js 18 + Express ( 4 services) |
|  Frontend | React 18 + Vite + Chart.js |
|  IA | Hugging Face  Zephyr-7B (chat) + Mistral-7B (audit) |
|  Infra | Docker Compose + Nginx |
|  Deploy | Hugging Face Spaces (Docker SDK, port 7860) |

---

## Les 4 microservices

###  Auth Service  port 3001
Authentification basée sur l'adresse wallet. MetaMask se connecte, le service génère un JWT. Pas de base de données, on fait confiance au wallet comme identité  c'est une approche que j'ai vue sur un blog Web3 et qui m'a convaincu.

###  Transaction Service  port 3002
Le pont entre le frontend et la blockchain. Lectures de solde, envoi de transactions, historique (50+ txs indexées). Interaction via **Web3.js** avec le nœud Hardhat.

###  Event Indexer  port 3003
Écoute les events du smart contract via **WebSocket** en temps réel. C'est là que j'ai compris la différence fondamentale avec HTTP polling : les events arrivent instantanément sans requêtes répétées. Gros gain.

###  Audit Service  port 3004  *le truc dont je suis le plus fier*

Envoie le code Solidity à **Mistral-7B** (HF API) pour détecter les vulnérabilités (reentrancy, overflow, access control...). Si l'API HF est down, un **fallback statique** intégré analyse les patterns dangereux dans le code.

| Endpoint | Description |
|---|---|
| `POST /scan` | Auditer un contrat envoyé dans le body |
| `GET /scan-all` | Scanner tous les `.sol` du projet |
| `GET /last-report` | Récupérer le dernier rapport |

###  ChatBot IA  dans le frontend
Assistant flottant alimenté par **Zephyr-7B-Beta**. Questions sur Solidity, le gas, la sécurité... C'est overkill pour ce projet mais je voulais apprendre à intégrer un LLM dans une appli React.

---

## Démarrage rapide

> **Prérequis :** Docker + Docker Compose, Node.js 18+, MetaMask

```bash
# 1. Cloner et configurer
git clone https://github.com/eulogep/dApp-Microservices-Blockchain-Voting-DAO.git
cd dapp-microservices
cp .env.example .env
# Remplir HF_API_TOKEN dans .env (compte Hugging Face gratuit)

# 2. Lancer tout
docker-compose up --build

# 3. Deployer les contrats (dans un 2eme terminal)
docker-compose exec hardhat-node npx hardhat run scripts/deploy.js --network localhost

# 4. Copier les adresses dans .env, puis redemarrer
docker-compose restart transaction-service event-indexer audit-service
```

> **MetaMask :** Réseau personnalisé  `http://127.0.0.1:8545`  Chain ID `1337`  Importer une clé privée Hardhat depuis la console

---

## Structure du projet

```
dapp-microservices/
  smart-contracts/
    contracts/
       VoteToken.sol         token ERC-20 maison
       Gestionnaire.sol      logique de vote
    scripts/deploy.js
  services/
    auth-service/
    transaction-service/
    event-indexer/
    audit-service/            le nouveau, avec HF 
  frontend/
    src/components/
        Dashboard.jsx
        ChatBot.jsx            assistant IA flottant 
        ConnectWallet.jsx
        TransactionsList.jsx
  docker-compose.yml
 nginx.conf
 Dockerfile.hf                  pour HF Spaces
 start.sh
```

---

## Ce qui m'a fait galérer

> Ces blocages m'ont tous appris quelque chose d'important.

** Le réseau Docker**  `localhost` dans un conteneur  `localhost` sur l'hôte. 2 jours perdus. Solution : `host.docker.internal` + `extra_hosts: host-gateway` dans le compose.

** WebSockets avec Web3**  Il faut un `WebsocketProvider`, pas un provider HTTP, pour les subscriptions. La doc n'est pas claire là-dessus.

** L'async en Solidity**  J'ai essayé de faire un appel HTTP depuis un smart contract pour appeler l'API HF. Évidemment ça ne marche pas, les contrats sont synchrones et isolés du monde extérieur. Gros moment de compréhension.

** Zephyr vs Mistral**  J'ai testé plusieurs modèles HF. Certains trop lents, d'autres inutilisables pour l'audit. J'ai gardé Zephyr pour le chat (rapide, conversationnel) et Mistral pour l'audit (plus précis sur le code).

---

## Ce que j'aurais fait différemment

-  **MongoDB/Redis**  persister les events indexés (là tout est en mémoire, perdu au redémarrage)
-  **OpenZeppelin**  pour l'ERC-20 au lieu de le coder from scratch (utile pour apprendre, inutilisable en prod)
-  **Plus de tests**  edge cases sur le Gestionnaire, fuzzing avec Echidna
-  **IPFS**  pour stocker les données lourdes hors de la blockchain
-  **Gestion des clés privées**  le `transaction-service` les reçoit en clair dans le body, c'est une vraie faille

---

## Déploiement sur Hugging Face Spaces

Configuré pour HF Spaces (SDK Docker, port 7860). Il suffit de renommer `Dockerfile.hf` en `Dockerfile` et de push. Nginx sert l'ensemble sur un seul port.

---

<div align="center">

*Projet ESIEA 2024  Euloge Junior Mabiala*
*Stack : Solidity  Node.js  React  Hugging Face  Docker*

</div>