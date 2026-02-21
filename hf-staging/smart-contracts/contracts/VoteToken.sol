// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title VoteToken
 * @dev Mon premier token ERC-20 ! J'ai essayé de comprendre comment l'argent
 * circule sur la blockchain. C'est fou, c'est juste un gros tableau (mapping)
 * qui dit qui possède quoi. Pas de base de données centrale !
 */
contract VoteToken {
    string public name = "EulogeToken";
    string public symbol = "ELG";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    // Le fameux mapping : une adresse balance vers un montant
    // C'est comme un dictionnaire Géant
    mapping(address => uint256) public balanceOf;
    
    // Pour les "allowances", j'ai compris que c'est pour autoriser 
    // quelqu'un d'autre (un contrat par ex) à dépenser pour nous.
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor() {
        // Au début, je me donne tout (1000 tokens)
        // TODO: Faire un système de mint plus propre plus tard
        _mint(msg.sender, 1000 * 10**uint256(decimals));
    }

    function _mint(address _to, uint256 _amount) internal {
        totalSupply += _amount;
        balanceOf[_to] += _amount;
        emit Transfer(address(0), _to, _amount);
    }

    function transfer(address _to, uint256 _value) public returns (bool success) {
        require(balanceOf[msg.sender] >= _value, "Pas assez de tokens !");
        balanceOf[msg.sender] -= _value;
        balanceOf[_to] += _value;
        emit Transfer(msg.sender, _to, _value);
        return true;
    }

    function approve(address _spender, uint256 _value) public returns (bool success) {
        allowance[msg.sender][_spender] = _value;
        emit Approval(msg.sender, _spender, _value);
        return true;
    }

    // TODO: Implémenter transferFrom pour que le Gestionnaire puisse prendre les tokens
    // Pour l'instant on fait simple, on fait confiance.
}
