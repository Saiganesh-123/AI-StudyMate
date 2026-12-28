import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AiStatusProvider } from './context/AiStatusContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AiStatusProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3800,
              style: {
                borderRadius: '12px',
                background: '#0F172A',
                color: '#F8FAFC',
                fontSize: '13.5px',
                fontWeight: 500,
                padding: '12px 16px',
                boxShadow: '0 10px 30px -10px rgba(15,23,42,0.45)',
              },
              success: { iconTheme: { primary: '#10B981', secondary: '#FFFFFF' } },
              error: { iconTheme: { primary: '#F43F5E', secondary: '#FFFFFF' } },
            }}
          />
        </AiStatusProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
