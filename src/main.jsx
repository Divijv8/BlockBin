import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import '@rainbow-me/rainbowkit/styles.css'
import { getDefaultConfig, RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { WagmiProvider, fallback, http } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CHAIN, RPC_URLS, WALLETCONNECT_PROJECT_ID } from './config'

const config = getDefaultConfig({
  appName: 'BlockBin',
  projectId: WALLETCONNECT_PROJECT_ID,
  chains: [CHAIN],
  transports: {
    [CHAIN.id]: fallback(RPC_URLS.map((url) => http(url))),
  },
})

const queryClient = new QueryClient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({ accentColor: '#6d5dfc', accentColorForeground: 'white', borderRadius: 'large' })}
        >
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>
)
