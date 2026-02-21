import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

/**
 * Dashboard : Interface principale avec Chart.js + Audit IA.
 * Le bouton "Auditer" appelle le service d'audit (Hugging Face)
 * qui analyse les smart contracts pour des vulnérabilités.
 */
const Dashboard = ({ account }) => {
  const [balance, setBalance] = useState("0");
  const [voteCount, setVoteCount] = useState(0);
  const [auditReport, setAuditReport] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);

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

  const runAudit = async () => {
    setAuditLoading(true);
    try {
      const response = await fetch('http://localhost:3004/scan-all');
      const data = await response.json();
      setAuditReport(data);
      console.log('Audit complete:', data);
    } catch (error) {
      console.error('Audit error:', error);
      setAuditReport({ error: error.message });
    } finally {
      setAuditLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#eab308';
      case 'LOW': return '#3b82f6';
      default: return '#6b7280';
    }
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
          <small>Ces votes sont immuables sur la blockchain !</small>
        </div>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', marginBottom: '30px' }}>
        <h3>Statistiques de Vote</h3>
        <Bar data={data} />
      </div>

      {/* Section Audit IA */}
      <div style={{ marginTop: '30px', padding: '20px', border: '2px solid #7c3aed', borderRadius: '12px', background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <div>
            <h3 style={{ margin: 0 }}>🔂 Audit de Sécurité IA</h3>
            <small style={{ color: '#666' }}>Powered by Hugging Face Inference API</small>
          </div>
          <button
            onClick={runAudit}
            disabled={auditLoading}
            style={{
              padding: '10px 20px', borderRadius: '8px', border: 'none',
              backgroundColor: '#7c3aed', color: 'white', cursor: 'pointer',
              fontSize: '14px', fontWeight: 'bold',
              opacity: auditLoading ? 0.6 : 1,
            }}
          >
            {auditLoading ? '⏳ Analyse en cours...' : '🔍 Auditer mes contrats'}
          </button>
        </div>

        {/* Rapport d'audit */}
        {auditReport && !auditReport.error && (
          <div style={{ marginTop: '15px' }}>
            <p style={{ fontSize: '13px', color: '#666' }}>
              {auditReport.totalContracts} contrat(s) analysé(s) — {auditReport.scannedAt}
            </p>
            {auditReport.reports.map((report, i) => (
              <div key={i} style={{ padding: '12px', marginTop: '10px', background: 'white', borderRadius: '8px', border: '1px solid #ddd' }}>
                <h4 style={{ margin: '0 0 8px 0' }}>📄 {report.contractName}</h4>
                {report.score !== undefined && (
                  <p style={{ margin: '4px 0', fontWeight: 'bold', color: report.score >= 7 ? '#22c55e' : report.score >= 4 ? '#eab308' : '#ef4444' }}>
                    Score de sécurité : {report.score}/10
                  </p>
                )}
                {report.summary && <p style={{ fontSize: '13px', color: '#555' }}>{report.summary}</p>}
                {report.vulnerabilities && report.vulnerabilities.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <strong>Vulnérabilités :</strong>
                    {report.vulnerabilities.map((v, j) => (
                      <div key={j} style={{ padding: '6px 10px', marginTop: '4px', borderLeft: '3px solid ' + getSeverityColor(v.severity), background: '#fff5f5' }}>
                        <span style={{ color: getSeverityColor(v.severity), fontWeight: 'bold', fontSize: '12px' }}>[{v.severity}]</span>
                        <span style={{ marginLeft: '8px', fontSize: '13px' }}>{v.message}</span>
                      </div>
                    ))}
                  </div>
                )}
                {report.warnings && report.warnings.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <strong>Warnings :</strong>
                    {report.warnings.map((w, k) => (
                      <div key={k} style={{ padding: '6px 10px', marginTop: '4px', borderLeft: '3px solid ' + getSeverityColor(w.severity), background: '#fffbeb' }}>
                        <span style={{ color: getSeverityColor(w.severity), fontWeight: 'bold', fontSize: '12px' }}>[{w.severity}]</span>
                        <span style={{ marginLeft: '8px', fontSize: '13px' }}>{w.message}</span>
                      </div>
                    ))}
                  </div>
                )}
                {report.analysis && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#f8f8f8', borderRadius: '6px', fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                    <strong>Analyse IA (modèle HF) :</strong>
                    <pre style={{ marginTop: '8px', whiteSpace: 'pre-wrap', fontSize: '12px' }}>{report.analysis}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {auditReport && auditReport.error && (
          <p style={{ color: '#ef4444', marginTop: '10px' }}>
            ❌ Erreur d'audit : {auditReport.error}
          </p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
