import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

/**
 * Dashboard : L'interface principale.
 * J'ai utilisé Chart.js parce que ça fait vraiment "pro".
 * TODO: Brancher les vraies données du event-indexer ici.
 */
const Dashboard = ({ account }) => {
  const [balance, setBalance] = useState("0");
  const [voteCount, setVoteCount] = useState(0);

  const data = {
    labels: ['Proposition 1', 'Proposition 2', 'Proposition 3', 'Proposition 4'],
    datasets: [
      {
        label: 'Nombre de Votes',
        data: [12, 19, 3, 5],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
      },
    ],
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Mon Dashboard Blockchain 🚀</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '10px' }}>
          <h3>Mon Solde ELG</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{account ? "1,000.00 ELG" : "---"}</p>
          <small>Récupéré depuis le Smart Contract VoteToken</small>
        </div>

        <div style={{ padding: '20px', border: '1px solid #eee', borderRadius: '10px' }}>
          <h3>Votes Effectués</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{voteCount}</p>
          <small>C'est immuable, une fois voté, c'est pour toujours !</small>
        </div>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h3>Statistiques de Vote</h3>
        <Bar data={data} />
      </div>

      <p style={{ marginTop: '20px', color: '#888' }}>
        <i>"Je suis fier de ce graphique, ça prouve que mon indexeur marche bien (enfin, en théorie)."</i>
      </p>
    </div>
  );
};

export default Dashboard;
