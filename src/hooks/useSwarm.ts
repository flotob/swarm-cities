import { useState, useEffect, useCallback } from 'react'
import { Bee } from '@ethersphere/bee-js'
import { BEE_API_URL } from '../config/wagmi'
import '../types/swarm.d.ts'

export type SwarmStatus = 'checking' | 'connected' | 'disconnected'
export type SwarmProvider = 'window.swarm' | 'bee-js' | 'none'

export interface SwarmNodeInfo {
  isConnected: boolean
  provider: SwarmProvider
  version?: string
  isFreedomBrowser?: boolean
}

/**
 * Hook to connect to Swarm via window.swarm (Freedom Browser) or local Bee node
 */
export function useSwarm() {
  const [bee] = useState(() => new Bee(BEE_API_URL))
  const [status, setStatus] = useState<SwarmStatus>('checking')
  const [nodeInfo, setNodeInfo] = useState<SwarmNodeInfo>({ 
    isConnected: false, 
    provider: 'none' 
  })
  const [error, setError] = useState<string | null>(null)

  const checkConnection = useCallback(async () => {
    setStatus('checking')
    setError(null)
    
    // First, check for window.swarm (Freedom Browser)
    if (window.swarm) {
      try {
        const isConnected = await window.swarm.isConnected()
        
        if (isConnected) {
          setNodeInfo({
            isConnected: true,
            provider: 'window.swarm',
            version: window.swarm.version,
            isFreedomBrowser: window.swarm.isFreedomBrowser,
          })
          setStatus('connected')
          console.log('Connected via window.swarm (Freedom Browser)')
          return
        }
      } catch (err) {
        console.warn('window.swarm.isConnected() failed:', err)
        // Fall through to try bee-js
      }
    }
    
    // Fallback: try local Bee node via bee-js
    try {
      const health = await bee.checkConnection()
      
      setNodeInfo({
        isConnected: true,
        provider: 'bee-js',
        version: health.version,
      })
      setStatus('connected')
      console.log('Connected via bee-js to local node:', health)
    } catch (err) {
      // Neither window.swarm nor local node available
      console.log('No Swarm connection available')
      setNodeInfo({ isConnected: false, provider: 'none' })
      setStatus('disconnected')
      
      // Set appropriate error message
      if (window.swarm) {
        setError('Swarm node is starting...')
      } else {
        setError('No Swarm connection. Use Freedom Browser or run a local Bee node.')
      }
    }
  }, [bee])

  useEffect(() => {
    checkConnection()
    
    // Periodically check connection
    const interval = setInterval(checkConnection, 30000)
    
    return () => clearInterval(interval)
  }, [checkConnection])

  return {
    // Connection state
    status,
    nodeInfo,
    error,
    checkConnection,
    
    // For direct access when needed
    bee,
    hasWindowSwarm: !!window.swarm,
  }
}

