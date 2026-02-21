const hre = require("hardhat");

async function main() {
  console.log("Déploiement des contrats par l'étudiant ambitieux...");

  // 1. Déployer le Token
  const VoteToken = await hre.ethers.getContractFactory("VoteToken");
  const token = await VoteToken.deploy();
  await token.waitForDeployment();
  console.log(`VoteToken déployé à : ${await token.getAddress()}`);

  // 2. Déployer le Gestionnaire
  const Gestionnaire = await hre.ethers.getContractFactory("Gestionnaire");
  const gestionnaire = await Gestionnaire.deploy();
  await gestionnaire.waitForDeployment();
  console.log(`Gestionnaire déployé à : ${await gestionnaire.getAddress()}`);

  console.log("Tout est prêt pour les microservices !");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
