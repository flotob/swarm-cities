import { createContext, useContext, ReactNode } from 'react'
import { Bee } from '@ethersphere/bee-js'
import { useSwarm, SwarmStatus, SwarmNodeInfo } from '../hooks/useSwarm'

interface SwarmContextValue {
  bee: Bee
  status: SwarmStatus
  nodeInfo: SwarmNodeInfo
  error: string | null
  checkConnection: () => Promise<void>
  hasWindowSwarm: boolean
}

const SwarmContext = createContext<SwarmContextValue | null>(null)

export function BeeProvider({ children }: { children: ReactNode }) {
  const swarmState = useSwarm()
  
  return (
    <SwarmContext.Provider value={swarmState}>
      {children}
    </SwarmContext.Provider>
  )
}

export function useBeeContext() {
  const context = useContext(SwarmContext)
  if (!context) {
    throw new Error('useBeeContext must be used within a BeeProvider')
  }
  return context
}

// Alias for clarity - same context, different name
export const useSwarmContext = useBeeContext
