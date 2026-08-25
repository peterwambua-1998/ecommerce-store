import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { Toaster } from './components/ui/sonner';


createRoot(document.getElementById('root')).render(
  <>
    <App />     
    <Toaster richColors />

  </>
);
