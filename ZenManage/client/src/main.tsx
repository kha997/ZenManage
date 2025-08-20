console.log('=== MAIN.TSX START ===');
console.log('Window location:', window.location.href);
console.log('Document ready state:', document.readyState);

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log('=== MAIN.TSX IMPORTS COMPLETED ===');

const container = document.getElementById('root');
console.log('Root container found:', !!container);
console.log('Container innerHTML length:', container?.innerHTML?.length || 0);

if (!container) {
  console.error('=== FATAL ERROR: Root element not found ===');
  throw new Error('Root element not found');
}

console.log('=== CREATING REACT ROOT ===');
const root = createRoot(container);

console.log('=== RENDERING APP ===');
root.render(
  <StrictMode>
    <App />
  </StrictMode>
);

console.log('=== MAIN.TSX COMPLETE ===');