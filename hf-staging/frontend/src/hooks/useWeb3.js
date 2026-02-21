import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

/**
 * useWeb3 : Mon premier hook personnalisé !
 * C'est ici que je gère la connexion à MetaMask.
 * J'ai appris que 'window.ethereum' est injecté par l'extension.
 */
export const useWeb3 = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Demander la permission à l'utilisateur
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const tempProvider = new ethers.BrowserProvider(window.ethereum);
        const tempSigner = await tempProvider.getSigner();

        setAccount(accounts[0]);
        setProvider(tempProvider);
        setSigner(tempSigner);

        console.log("Connecté avec succès !");
      } catch (error) {
        console.error("L'utilisateur a refusé ou erreur :", error);
      }
    } else {
      alert("Installe MetaMask d'abord ! C'est indispensable pour le Web3.");
    }
  };

  useEffect(() => {
    // Est-ce qu'on est déjà connecté ?
    if (window.ethereum && window.ethereum.selectedAddress) {
      connectWallet();
    }
  }, []);

  return { provider, signer, account, connectWallet };
};
