import { useState, useEffect, useCallback } from 'react'
import { Bee } from '@ethersphere/bee-js'
import { BEE_API_URL } from '../config/wagmi'

export type BeeStatus = 'checking' | 'connected' | 'disconnected'

export interface BeeNodeInfo {
  isConnected: boolean
  version?: string
  status?: string
}

export function useBee() {
  const [bee] = useState(() => new Bee(BEE_API_URL))
  const [status, setStatus] = useState<BeeStatus>('checking')
  const [nodeInfo, setNodeInfo] = useState<BeeNodeInfo>({ isConnected: false })
  const [error, setError] = useState<string | null>(null)

  const checkConnection = useCallback(async () => {
    setStatus('checking')
    setError(null)
    
    try {
      // Check if bee node is healthy
      const health = await bee.checkConnection()
      
      // Try to get node info
      const nodeAddresses = await bee.getNodeAddresses()
      
      setNodeInfo({
        isConnected: true,
        version: health.version,
        status: health.status,
      })
      setStatus('connected')
      
      console.log('Bee node connected:', {
        health,
        overlay: nodeAddresses.overlay,
      })
    } catch (err) {
      console.error('Bee connection error:', err)
      setNodeInfo({ isConnected: false })
      setStatus('disconnected')
      setError(err instanceof Error ? err.message : 'Failed to connect to Bee node')
    }
  }, [bee])

  useEffect(() => {
    checkConnection()
    
    // Periodically check connection
    const interval = setInterval(checkConnection, 30000) // Every 30 seconds
    
    return () => clearInterval(interval)
  }, [checkConnection])

  return {
    bee,
    status,
    nodeInfo,
    error,
    checkConnection,
  }
}

