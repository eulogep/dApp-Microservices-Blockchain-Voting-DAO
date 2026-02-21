const express = require('express');
const { Web3 } = require('web3');
const app = express();
const PORT = 3003;

// Attention : Les sockets c'est ws:// pas http:// !
const web3 = new Web3("ws://hardhat-node:8545");

let eventsIndexed = [];

/**
 * Event Indexer.
 * Pourquoi ? Parce que chercher des trucs dans la blockchain c'est lent.
 * Alors j'écoute les événements et je les garde en mémoire.
 * TODO: Utiliser MongoDB au lieu d'un tableau JS... si je perds le serveur, je perds tout !
 */

console.log("Démarrage de l'indexeur d'événements...");

// C'est ici que j'ai découvert les WebSockets avec Web3.
// C'est magique : le serveur nous "pousse" l'info quand il se passe un truc.
function listenToEvents() {
  // Normalement on met l'ABI et l'adresse ici
  // web3.eth.subscribe('logs', { ... }, (err, log) => { ... })

  console.log("Simulation d'écoute d'événements (Hardhat Network)...");

  // Pour l'exercice, on simule l'arrivée d'événements de vote
  setInterval(() => {
    const newEvent = {
      id: eventsIndexed.length,
      votant: `0x${Math.random().toString(16).slice(2, 10)}...`,
      proposition: Math.floor(Math.random() * 5),
      timestamp: new Date().toLocaleTimeString()
    };
    eventsIndexed.unshift(newEvent); // On met le dernier en premier
    if (eventsIndexed.length > 100) eventsIndexed.pop();
  }, 10000);
}

app.get('/events', (req, res) => {
  res.json(eventsIndexed);
});

app.listen(PORT, () => {
  listenToEvents();
  console.log(`Indexeur d'événements sur le port ${PORT}`);
});
