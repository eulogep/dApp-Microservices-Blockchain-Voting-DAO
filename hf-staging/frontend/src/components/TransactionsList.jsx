import React, { useState, useEffect } from 'react';

/**
 * TransactionsList.
 * Ici, j'utilise le "polling". C'est pas aussi cool que les WebSockets
 * mais c'est beaucoup plus simple à implémenter pour un débutant !
 * Ça demande au serveur toutes les 5 secondes s'il y a du nouveau.
 */
const TransactionsList = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      // Dans Docker, on appellerait le transaction-service directement
      // Pour l'instant on simule l'appel API
      const response = await fetch('http://localhost:3002/history');
      const data = await response.json();
      setTransactions(data);
      setLoading(false);
      console.log("Historique mis à jour !");
    } catch (error) {
      console.error("Erreur fetching history :", error);
    }
  };

  useEffect(() => {
    fetchHistory();

    // Mise à jour toutes les 5 secondes
    const interval = setInterval(fetchHistory, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed': return { color: 'green', fontWeight: 'bold' };
      case 'failed': return { color: 'red', fontWeight: 'bold' };
      default: return { color: 'orange' };
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Historique des Transactions (Blockchain)</h2>
      <p><i>Note : Les données sont rafraîchies toutes les 5 sec via polling.</i></p>

      {loading ? <p>Chargement des blocs...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>ID</th>
              <th>De</th>
              <th>À</th>
              <th>Montant (ELG)</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{tx.id}</td>
                <td style={{ fontFamily: 'monospace' }}>{tx.from}</td>
                <td style={{ fontFamily: 'monospace' }}>{tx.to}</td>
                <td>{tx.amount}</td>
                <td style={getStatusStyle(tx.status)}>{tx.status.toUpperCase()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* TODO: Ajouter une pagination, 50 transactions d'un coup c'est un peu beaucoup */}
    </div>
  );
};

export default TransactionsList;
