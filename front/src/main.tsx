import React from 'react';
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Provider from "@/components/ui/provider"
import './index.css'
import App from './App.tsx'
import { ChakraProvider } from '@chakra-ui/react';
import system from './theme';

const queryClient = new QueryClient();

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found')
}

createRoot(rootElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={system}>
        <Provider>
          <App />
        </Provider>
      </ChakraProvider>
    </QueryClientProvider>
  </React.StrictMode>,
) 