import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { mainnet, gnosis, sepolia } from 'wagmi/chains'

// Gnosis Chain is where Swarm operates
export const config = getDefaultConfig({
  appName: 'Swarm Cities',
  projectId: 'swarm-cities-local', // For local dev; replace with WalletConnect project ID for production
  chains: [gnosis, mainnet, sepolia],
  ssr: false,
})

// Bee node configuration
export const BEE_API_URL = 'http://localhost:1633'
export const BEE_DEBUG_API_URL = 'http://localhost:1635'

