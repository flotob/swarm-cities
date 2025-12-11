import { createContext, useContext, ReactNode } from 'react'
import { Bee } from '@ethersphere/bee-js'
import { useBee, BeeStatus, BeeNodeInfo } from '../hooks/useBee'

interface BeeContextValue {
  bee: Bee
  status: BeeStatus
  nodeInfo: BeeNodeInfo
  error: string | null
  checkConnection: () => Promise<void>
}

const BeeContext = createContext<BeeContextValue | null>(null)

export function BeeProvider({ children }: { children: ReactNode }) {
  const beeState = useBee()
  
  return (
    <BeeContext.Provider value={beeState}>
      {children}
    </BeeContext.Provider>
  )
}

export function useBeeContext() {
  const context = useContext(BeeContext)
  if (!context) {
    throw new Error('useBeeContext must be used within a BeeProvider')
  }
  return context
}

