/**
 * INDEX.JS - Point d'entrée de l'application React
 * 
 * C'est ici que React "prend le contrôle" de la page HTML
 * et rend notre application dans le div avec id="root"
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Styles globaux (on pourrait aussi utiliser un fichier CSS séparé)
const globalStyles = {
  margin: 0,
  padding: 0,
  boxSizing: 'border-box'
};

// Appliquer les styles globaux
document.body.style.margin = '0';
document.body.style.padding = '0';
document.body.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

// Créer la racine React et rendre l'application
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
