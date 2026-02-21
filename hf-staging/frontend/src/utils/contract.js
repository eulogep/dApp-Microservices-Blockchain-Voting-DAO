/**
 * Utilitaires pour les contrats.
 * TODO: Copier ici les fichiers JSON générés par Hardhat dans 'artifacts/contracts/...'
 * Pour l'instant, je mets des placeholders parce que je déploie en local.
 */

export const VOTE_TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
export const GESTIONNAIRE_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

export const VOTE_TOKEN_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function symbol() view returns (string)",
  "event Transfer(address indexed from, address indexed to, uint256 amount)"
];

export const GESTIONNAIRE_ABI = [
  "function voter(uint256 propositionId) public",
  "function getResultats(uint256 propositionId) view returns (uint256)",
  "event VoteEffectue(address indexed votant, uint256 proposition)"
];

// Note : J'ai appris qu'on peut utiliser "Human-Readable ABI" avec Ethers.js.
// C'est quand même plus lisible que le gros JSON illisible !
