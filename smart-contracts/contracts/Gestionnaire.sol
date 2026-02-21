// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Gestionnaire
 * @dev C'est ici que la magie opère. J'ai découvert qu'on peut stocker
 * des règles de vote qui sont impossibles à tricher une fois sur la blockchain.
 * Immuabilité = Super important !
 */
contract Gestionnaire {
    // On garde une trace de qui a voté quoi
    mapping(address => uint256) public votes;
    
    // Résultats simplifiés (ID de proposition -> compte)
    mapping(uint256 => uint256) public resultats;

    event VoteEffectue(address indexed votant, uint256 propositionId);

    /**
     * @dev Voter pour une proposition. 
     * J'ai mis une condition simple : faut juste dire quel ID on veut.
     * TODO: Lier ça au VoteToken pour vérifier que le gars a bien des ELG.
     * Pour l'instant, je découvre comment les mappings fonctionnent.
     */
    function voter(uint256 propositionId) public {
        // Un petit check pour pas voter deux fois (enfin, on écrase ici)
        // Dans le futur, faudra empêcher de changer d'avis ?
        votes[msg.sender] = propositionId;
        resultats[propositionId] += 1;
        
        emit VoteEffectue(msg.sender, propositionId);
    }

    function getResultats(uint256 propositionId) public view returns (uint256) {
        return resultats[propositionId];
    }
    
    // Note d'apprentissage : Les fonctions "view" ne coûtent pas de gaz !
    // C'est génial pour lire les données sans payer.
}
