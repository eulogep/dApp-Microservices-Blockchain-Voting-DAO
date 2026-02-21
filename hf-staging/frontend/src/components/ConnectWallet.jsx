import React from 'react';

const ConnectWallet = ({ account, connectWallet }) => {
  // Petit utilitaire pour raccourcir l'adresse comme sur OpenSea
  const shortAddress = (addr) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <div style={{ padding: '20px', borderBottom: '1px solid #ddd' }}>
      {!account ? (
        <button
          onClick={connectWallet}
          style={{ backgroundColor: '#f6851b', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}
        >
          🦊 Connecter MetaMask
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '14px', color: '#666' }}>Connecté en tant que :</span>
          <strong style={{ fontFamily: 'monospace' }}>{shortAddress(account)}</strong>
        </div>
      )}

      {/* Note d'étudiant : J'ai mis des couleurs oranges pour rappeler MetaMask ! */}
    </div>
  );
};

export default ConnectWallet;
