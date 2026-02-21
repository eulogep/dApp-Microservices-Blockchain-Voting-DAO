const express = require('express');
const { Web3 } = require('web3');
const app = express();
const PORT = 3002;

app.use(express.json());

// Connexion au nœud Hardhat local
// Note : 'hardhat-node' sera le nom DNS dans Docker Compose
const web3 = new Web3("http://hardhat-node:8545");

/**
 * Service de transactions.
 * C'est le pont entre le monde Web2 et la Blockchain.
 * J'ai appris que pour envoyer une transaction, il faut une clé privée...
 * TODO: Ne pas stocker les clés privées en dur (utiliser un Vault ?).
 */

app.get('/balance/:address', async (req, res) => {
  try {
    const balance = await web3.eth.getBalance(req.params.address);
    res.json({ balance: web3.utils.fromWei(balance, 'ether') + " ETH" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/transactions', async (req, res) => {
  const { from, to, amount, privateKey } = req.body;

  try {
    // Envoi simple d'ETH pour tester
    const tx = {
      from,
      to,
      value: web3.utils.toWei(amount, 'ether'),
      gas: 21000,
    };

    const signedTx = await web3.eth.accounts.signTransaction(tx, privateKey);
    const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction);

    res.json({ success: true, transactionHash: receipt.transactionHash });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint pour simuler une liste de transactions (exigence de l'étape 4)
app.get('/history', (req, res) => {
  // Liste fictive de 50+ transactions pour le dashboard
  const history = Array.from({ length: 55 }, (_, i) => ({
    id: i,
    from: "0x123...abcd",
    to: "0x987...zyxw",
    amount: (Math.random() * 2).toFixed(4),
    status: i % 10 === 0 ? "failed" : "confirmed",
    timestamp: new Date().toISOString()
  }));
  res.json(history);
});

app.listen(PORT, () => {
  console.log(`Transaction service écoute sur le port ${PORT}`);
  console.log("Web3.js c'est puissant mais les erreurs d'async/await sont dures à débugger !");
});
