import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useWeb3 } from './hooks/useWeb3';
import Dashboard from './components/Dashboard';
import ConnectWallet from './components/ConnectWallet';
import TransactionsList from './components/TransactionsList';
import ChatBot from './components/ChatBot';

/**
 * App.jsx : Structure principale avec React Router + ChatBot IA.
 * Le ChatBot est alimenté par Hugging Face (Zephyr-7B).
 */
function App() {
  const { account, connectWallet } = useWeb3();

  return (
    <Router>
      <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <nav style={{ padding: '10px 20px', backgroundColor: '#333', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Link to="/" style={{ color: 'white', textDecoration: 'none', marginRight: '20px', fontWeight: 'bold' }}>🏠 Dashboard</Link>
            <Link to="/vote" style={{ color: 'white', textDecoration: 'none', marginRight: '20px' }}>🗳️ Voter</Link>
            <Link to="/history" style={{ color: 'white', textDecoration: 'none' }}>📜 Historique</Link>
          </div>
          <span style={{ fontSize: '12px', opacity: 0.7 }}>Projet Étudiant Blockchain 2024</span>
        </nav>

        <ConnectWallet account={account} connectWallet={connectWallet} />

        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Dashboard account={account} />} />
            <Route path="/history" element={<TransactionsList />} />
            <Route path="/vote" element={
              <div style={{ padding: '40px', textAlign: 'center' }}>
                <h2>Interface de Vote Immuable</h2>
                <p>Bientôt disponible... Je galère encore avec le mapping complex de Solidity !</p>
                <button disabled style={{ padding: '10px 20px' }}>Voter pour Prop 1</button>
              </div>
            } />
          </Routes>
        </main>

        <footer style={{ padding: '10px', backgroundColor: '#f9f9f9', textAlign: 'center', fontSize: '12px' }}>
          Fait avec Curiosité et pas mal de cafés ☕ | Powered by Hugging Face �J\n        </footer>

        {/* ChatBot IA flottant */}
        <ChatBot />
      </div>
    </Router>
  );
}

export default App;
