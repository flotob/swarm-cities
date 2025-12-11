import '@rainbow-me/rainbowkit/styles.css'
import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import { config } from './config/wagmi'
import { BeeProvider } from './context/BeeContext'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Workspace } from './components/Workspace'
import './App.css'

const queryClient = new QueryClient()

type AppView = 'home' | 'workspace'

function AppContent() {
  const [view, setView] = useState<AppView>('home')
  
  return (
    <div className="app">
      <Header onLogoClick={() => setView('home')} showBackButton={view === 'workspace'} />
      
      {view === 'home' && (
        <main className="main">
          <Hero onStartBuilding={() => setView('workspace')} />
        </main>
      )}
      
      {view === 'workspace' && (
        <Workspace />
      )}
      
      {view === 'home' && (
        <footer className="footer">
          <p>Powered by Swarm 🐝 — Decentralized storage for a decentralized web</p>
        </footer>
      )}
    </div>
  )
}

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
            <AppContent />
          </BeeProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default App
