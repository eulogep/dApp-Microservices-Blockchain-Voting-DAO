const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Gestionnaire de Vote", function () {
  it("Devrait enregistrer un vote correctement", async function () {
    const Gestionnaire = await ethers.getContractFactory("Gestionnaire");
    const gestionnaire = await Gestionnaire.deploy();
    await gestionnaire.waitForDeployment();

    // Je teste si mon vote est bien pris en compte
    await gestionnaire.voter(1);
    const result = await gestionnaire.getResultats(1);

    expect(result).to.equal(1);
    console.log("Test réussi ! J'ai enfin compris comment les tests marchent avec Ethers.js");
  });
});
