require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.19",
  networks: {
    // C'est mon réseau de test local. Super pratique pour pas payer de vrai ETH !
    localhost: {
      url: "http://127.0.0.1:8545"
    }
  }
};
