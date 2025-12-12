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
}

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
 * Upload a website to Swarm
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

