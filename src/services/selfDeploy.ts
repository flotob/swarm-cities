/**
 * Self-Deploy Service
 * 
 * Allows Swarm Cities to deploy itself to Swarm.
 * Works by reading the deploy-manifest.json and fetching all listed files.
 */

import { publishWithFeed, hasWindowSwarm, type PublishResult } from './swarm'

// Fixed topic for Swarm Cities deployment
const SWARM_CITIES_TOPIC = 'swarm-cities'

export interface DeployManifest {
  name: string
  version: string
  buildTime: string
  indexDocument: string
  files: string[]
  totalSize: number
  fileCount: number
}

export interface DeployStatus {
  available: boolean
  manifest: DeployManifest | null
  hasSwarm: boolean
  error?: string
}

/**
 * Check if self-deploy is available
 * Returns manifest if available, null otherwise
 */
export async function checkDeployAvailable(): Promise<DeployStatus> {
  const hasSwarm = hasWindowSwarm()
  
  try {
    const response = await fetch('/deploy-manifest.json')
    
    if (!response.ok) {
      return {
        available: false,
        manifest: null,
        hasSwarm,
        error: 'No deploy manifest found (dev mode)',
      }
    }
    
    const manifest = await response.json() as DeployManifest
    
    return {
      available: hasSwarm,
      manifest,
      hasSwarm,
      error: hasSwarm ? undefined : 'Swarm not available (use Freedom Browser)',
    }
  } catch (error) {
    return {
      available: false,
      manifest: null,
      hasSwarm,
      error: 'Failed to load deploy manifest',
    }
  }
}

/**
 * Fetch a file and convert to File object
 */
async function fetchAsFile(path: string): Promise<File> {
  const response = await fetch(`/${path}`)
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}: ${response.status}`)
  }
  
  const blob = await response.blob()
  return new File([blob], path, { type: blob.type || getMimeType(path) })
}

/**
 * Get MIME type from file extension
 */
function getMimeType(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase()
  
  const mimeTypes: Record<string, string> = {
    'html': 'text/html',
    'css': 'text/css',
    'js': 'application/javascript',
    'json': 'application/json',
    'svg': 'image/svg+xml',
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'ico': 'image/x-icon',
    'woff': 'font/woff',
    'woff2': 'font/woff2',
    'ttf': 'font/ttf',
    'eot': 'application/vnd.ms-fontobject',
  }
  
  return mimeTypes[ext || ''] || 'application/octet-stream'
}

export type DeployProgress = 
  | { stage: 'fetching'; current: number; total: number }
  | { stage: 'uploading' }
  | { stage: 'creating-feed' }
  | { stage: 'done'; result: PublishResult }
  | { stage: 'error'; error: string }

/**
 * Deploy Swarm Cities to Swarm
 */
export async function deploySelf(
  manifest: DeployManifest,
  onProgress?: (progress: DeployProgress) => void
): Promise<PublishResult> {
  try {
    // 1. Fetch all files
    const files: File[] = []
    const total = manifest.files.length
    
    for (let i = 0; i < manifest.files.length; i++) {
      const path = manifest.files[i]
      onProgress?.({ stage: 'fetching', current: i + 1, total })
      
      const file = await fetchAsFile(path)
      files.push(file)
    }
    
    // 2. Upload to Swarm with feed
    onProgress?.({ stage: 'uploading' })
    
    const result = await publishWithFeed(files, SWARM_CITIES_TOPIC, {
      indexDocument: manifest.indexDocument,
    })
    
    onProgress?.({ stage: 'done', result })
    
    return result
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    onProgress?.({ stage: 'error', error: errorMessage })
    throw error
  }
}

/**
 * Get the expected permanent URL for Swarm Cities
 * (based on existing deployment if any)
 */
export function getSwarmCitiesUrl(): string | null {
  // Check registry for existing deployment
  try {
    const registry = localStorage.getItem('swarm-cities-registry')
    if (registry) {
      const data = JSON.parse(registry)
      const site = data.feedSites?.find((s: { name: string }) => s.name === SWARM_CITIES_TOPIC)
      if (site) {
        return site.permanentUrl
      }
    }
  } catch {
    // Ignore
  }
  return null
}

