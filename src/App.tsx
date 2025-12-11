import '@rainbow-me/rainbowkit/styles.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { config } from './config/wagmi'
import { BeeProvider } from './context/BeeContext'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import './App.css'

const queryClient = new QueryClient()

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider 
          theme={darkTheme({
            accentColor: '#ff6b00',
            accentColorForeground: '#0a0a0f',
            borderRadius: 'medium',
            fontStack: 'system',
          })}
        >
          <BeeProvider>
            <div className="app">
              <Header />
              <main className="main">
                <Hero />
              </main>
              <footer className="footer">
                <p>Powered by Swarm 🐝 — Decentralized storage for a decentralized web</p>
              </footer>
            </div>
          </BeeProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App
