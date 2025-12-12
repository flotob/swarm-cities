/**
 * Swarm Service - Abstraction layer for Swarm operations
 * 
 * Supports two backends:
 * - window.swarm (Freedom Browser)
 * - bee-js (local Bee node for development)
 */

import { Bee } from '@ethersphere/bee-js'
import { BEE_API_URL } from '../config/wagmi'
import '../types/swarm.d.ts'

// Error codes from window.swarm spec
export const SwarmErrorCodes = {
  USER_REJECTED: 4001,
  UNAUTHORIZED: 4100,
  DISCONNECTED: 4900,
  NO_STAMP: 4901,
  INSUFFICIENT_CAPACITY: 4902,
  FEED_NOT_FOUND: 4903,
  NETWORK_ERROR: -32000,
} as const

export interface SwarmError extends Error {
  code: number
  data?: unknown
}

export function isSwarmError(err: unknown): err is SwarmError {
  return err instanceof Error && 'code' in err && typeof (err as SwarmError).code === 'number'
}

export interface UploadResult {
  reference: string
  tagUid?: number
}

export interface PublishResult {
  contentReference: string
  feedReference?: string
  permanentUrl?: string
  isUpdate: boolean
  ownerAddress?: string
}

export interface SiteInfo {
  topic: string
  feedManifest: string
  ownerAddress: string
  lastPublished: number
  permanentUrl: string
}

// LocalStorage keys
const SITES_STORAGE_KEY = 'swarm-cities-sites'

/**
 * Get human-readable error message from Swarm error code
 */
export function getSwarmErrorMessage(code: number): string {
  switch (code) {
    case SwarmErrorCodes.USER_REJECTED:
      return 'Permission denied. Please approve the request to continue.'
    case SwarmErrorCodes.UNAUTHORIZED:
      return 'Not authorized. Please grant the required permissions.'
    case SwarmErrorCodes.DISCONNECTED:
      return 'Swarm node is not connected. Please wait or check your connection.'
    case SwarmErrorCodes.NO_STAMP:
      return 'No postage stamp available. Please get a stamp in your browser settings.'
    case SwarmErrorCodes.INSUFFICIENT_CAPACITY:
      return 'Postage stamp is full. Please get a new stamp.'
    case SwarmErrorCodes.FEED_NOT_FOUND:
      return 'Feed not found. This is expected for first-time publishing.'
    case SwarmErrorCodes.NETWORK_ERROR:
      return 'Network error. Please try again.'
    default:
      return 'An unexpected error occurred.'
  }
}

/**
 * Check if window.swarm is available
 */
export function hasWindowSwarm(): boolean {
  return typeof window !== 'undefined' && !!window.swarm
}

/**
 * Convert in-memory project files to File objects for upload
 */
export function projectFilesToFileArray(
  files: Array<{ path: string; content: string; mimeType: string; isBinary: boolean }>
): File[] {
  return files.map(file => {
    let blob: Blob
    
    if (file.isBinary) {
      // Decode base64 content
      const binaryString = atob(file.content)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }
      blob = new Blob([bytes], { type: file.mimeType })
    } else {
      // Text content
      blob = new Blob([file.content], { type: file.mimeType })
    }
    
    return new File([blob], file.path, { type: file.mimeType })
  })
}

/**
 * Upload a website to Swarm (without feed - returns temporary URL)
 * 
 * Uses window.swarm if available, otherwise falls back to bee-js
 */
export async function uploadSite(
  files: File[],
  options: { indexDocument?: string; errorDocument?: string } = {}
): Promise<UploadResult> {
  const { indexDocument = 'index.html', errorDocument } = options
  
  if (hasWindowSwarm()) {
    // Use window.swarm (Freedom Browser)
    console.log('Uploading via window.swarm...')
    
    const stamp = await window.swarm!.getUsableStamp()
    console.log('Got stamp:', stamp.batchId.slice(0, 8) + '...')
    
    const result = await window.swarm!.uploadFiles(stamp.batchId, files, {
      indexDocument,
      errorDocument,
    })
    
    console.log('Upload complete:', result.reference)
    return result
  } else {
    // Fallback to bee-js (local development)
    console.log('Uploading via bee-js to local node...')
    
    const bee = new Bee(BEE_API_URL)
    
    // Get batch ID from localStorage for dev
    const batchId = localStorage.getItem('dev-batch-id')
    if (!batchId) {
      const error = new Error('No postage stamp configured for local development') as SwarmError
      error.code = SwarmErrorCodes.NO_STAMP
      throw error
    }
    
    const result = await bee.uploadFiles(batchId, files, {
      indexDocument,
      errorDocument,
    })
    
    console.log('Upload complete:', result.reference.toHex())
    return {
      reference: result.reference.toHex(),
      tagUid: result.tagUid,
    }
  }
}

/**
 * Publish a website with a persistent feed URL
 * 
 * This creates a feed that can be updated, giving a permanent URL.
 * The URL stays the same even when the site content changes.
 */
export async function publishWithFeed(
  files: File[],
  topic: string,
  options: { indexDocument?: string; errorDocument?: string } = {}
): Promise<PublishResult> {
  const { indexDocument = 'index.html', errorDocument } = options
  
  if (!hasWindowSwarm()) {
    // For local development, fall back to simple upload (no feeds)
    console.warn('Feeds not supported in local development. Using simple upload.')
    const result = await uploadSite(files, options)
    return {
      contentReference: result.reference,
      permanentUrl: getBzzUrl(result.reference),
      isUpdate: false,
    }
  }
  
  console.log('Publishing with feed, topic:', topic)
  
  // 1. Get stamp
  const stamp = await window.swarm!.getUsableStamp()
  console.log('Got stamp:', stamp.batchId.slice(0, 8) + '...')
  
  // 2. Upload files
  console.log('Uploading files...')
  const uploadResult = await window.swarm!.uploadFiles(stamp.batchId, files, {
    indexDocument,
    errorDocument,
  })
  console.log('Files uploaded:', uploadResult.reference)
  
  // 3. Get wallet signer
  console.log('Getting wallet signer...')
  const signer = await window.swarm!.getWalletSigner()
  const ownerAddress = signer.address
  console.log('Signer address:', ownerAddress)
  
  // 4. Create/update feed
  console.log('Updating feed...')
  const writer = window.swarm!.makeFeedWriter('sequence', topic, signer)
  await writer.upload(stamp.batchId, uploadResult.reference)
  console.log('Feed updated')
  
  // 5. Check if we already have a manifest for this topic
  const existingSite = getSiteByTopic(topic)
  let feedManifest: string
  let isUpdate = false
  
  if (existingSite && existingSite.ownerAddress === ownerAddress) {
    // This is an update - reuse existing manifest
    feedManifest = existingSite.feedManifest
    isUpdate = true
    console.log('Updating existing site, manifest:', feedManifest)
  } else {
    // First publish - create new manifest
    console.log('Creating feed manifest...')
    const manifest = await window.swarm!.createFeedManifest(
      stamp.batchId,
      'sequence',
      topic,
      ownerAddress
    )
    feedManifest = manifest.reference
    console.log('Feed manifest created:', feedManifest)
  }
  
  // 6. Save site info
  const permanentUrl = getBzzUrl(feedManifest)
  saveSiteInfo({
    topic,
    feedManifest,
    ownerAddress,
    lastPublished: Date.now(),
    permanentUrl,
  })
  
  console.log('Published successfully!')
  console.log('Permanent URL:', permanentUrl)
  
  return {
    contentReference: uploadResult.reference,
    feedReference: feedManifest,
    permanentUrl,
    isUpdate,
    ownerAddress,
  }
}

/**
 * Get the bzz:// URL for a reference
 */
export function getBzzUrl(reference: string): string {
  return `bzz://${reference}/`
}

/**
 * Get the gateway URL for a reference (for preview in regular browsers)
 */
export function getGatewayUrl(reference: string, gateway = 'https://gateway.ethswarm.org'): string {
  return `${gateway}/bzz/${reference}/`
}

// ============================================================================
// Site Storage (localStorage)
// ============================================================================

/**
 * Get all saved sites
 */
export function getSavedSites(): SiteInfo[] {
  try {
    const data = localStorage.getItem(SITES_STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

/**
 * Get a site by topic
 */
export function getSiteByTopic(topic: string): SiteInfo | undefined {
  const sites = getSavedSites()
  return sites.find(s => s.topic === topic)
}

/**
 * Save site info
 */
export function saveSiteInfo(site: SiteInfo): void {
  const sites = getSavedSites()
  const existingIndex = sites.findIndex(s => s.topic === site.topic)
  
  if (existingIndex >= 0) {
    sites[existingIndex] = site
  } else {
    sites.push(site)
  }
  
  localStorage.setItem(SITES_STORAGE_KEY, JSON.stringify(sites))
}

/**
 * Delete a saved site
 */
export function deleteSavedSite(topic: string): void {
  const sites = getSavedSites().filter(s => s.topic !== topic)
  localStorage.setItem(SITES_STORAGE_KEY, JSON.stringify(sites))
}

/**
 * Generate a default topic name from a site name
 * Normalizes to lowercase, replaces spaces with hyphens
 */
export function generateTopic(siteName: string): string {
  return siteName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50) // Limit length
}

/**
 * Check if a topic is valid
 */
export function isValidTopic(topic: string): boolean {
  return topic.length > 0 && topic.length <= 50 && /^[a-z0-9-]+$/.test(topic)
}
