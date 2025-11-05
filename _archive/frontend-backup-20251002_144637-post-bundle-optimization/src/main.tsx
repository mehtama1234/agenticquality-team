import React from 'react';
import ReactDOM from 'react-dom/client';

import App from '../App.tsx';

import { ApiClientDataProvider } from './contexts/ApiClientDataContext';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ApiClientDataProvider>
      <App />
    </ApiClientDataProvider>
  </React.StrictMode>
);
