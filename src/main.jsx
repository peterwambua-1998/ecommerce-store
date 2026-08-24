import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { Toaster } from './components/ui/sonner';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  // <StrictMode>
  //   <QueryClientProvider client={queryClient}>
  //     <BrowserRouter>
  //       {/* <BrowserRouter basename="/portal"> */}
  //       <App />
  //       <Toaster richColors />
  //     </BrowserRouter>
  //   </QueryClientProvider>
  // </StrictMode>,
  <>
    <App />     
    <Toaster richColors />

  </>
);
