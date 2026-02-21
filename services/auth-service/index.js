const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = 3001;

app.use(express.json());

const SECRET_KEY = "mon_secret_etudiant_super_secure";

/**
 * Service d'authentification simplifié.
 * Ici, on ne gère pas de base de données d'utilisateurs. 
 * On fait confiance à l'adresse du wallet envoyée par le frontend.
 */

app.post('/login', (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).send("Il faut une adresse wallet !");

  // Génération du JWT avec l'adresse du wallet comme identifiant
  const token = jwt.sign({ address }, SECRET_KEY, { expiresIn: '1h' });
  console.log(`Nouvelle session pour : ${address}`);
  res.json({ token });
});

app.post('/verify', (req, res) => {
  const { token } = req.body;
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({ valid: true, address: decoded.address });
  } catch (err) {
    res.status(401).json({ valid: false, message: "Token invalide ou expiré" });
  }
});

app.listen(PORT, () => {
  console.log(`Auth service tourne sur le port ${PORT}`);
  console.log("C'est ma première API Node.js avec JWT, j'espère que c'est safe !");
});
