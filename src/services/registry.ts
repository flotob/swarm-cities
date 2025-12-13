/**
 * Registry Service - Manages localStorage persistence for sites and uploads
 * 
 * Stores:
 * - Feed sites (permanent URLs)
 * - Simple uploads (one-time, temporary URLs)
 */

// ============================================================================
// Types
// ============================================================================

export interface FeedSite {
  type: 'feed'
  name: string              // topic name (e.g., "my-portfolio")
  feedManifest: string      // permanent URL reference
  ownerAddress: string      // wallet address
  lastPublished: number     // timestamp
  permanentUrl: string      // bzz:// URL
}

export interface SimpleUpload {
  type: 'simple'
  reference: string         // content hash
  url: string               // bzz:// URL
  uploadedAt: number        // timestamp
  fileCount: number         // for display
}

export interface Registry {
  feedSites: FeedSite[]
  simpleUploads: SimpleUpload[]
}

// ============================================================================
// Constants
// ============================================================================

const REGISTRY_KEY = 'swarm-cities-registry'
const MAX_SIMPLE_UPLOADS = 20 // Keep last N simple uploads

// ============================================================================
// Registry Operations
// ============================================================================

/**
 * Get the entire registry
 */
export function getRegistry(): Registry {
  try {
    const data = localStorage.getItem(REGISTRY_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (err) {
    console.error('Failed to load registry:', err)
  }
  return { feedSites: [], simpleUploads: [] }
}

/**
 * Save the entire registry
 */
function saveRegistry(registry: Registry): void {
  try {
    localStorage.setItem(REGISTRY_KEY, JSON.stringify(registry))
  } catch (err) {
    console.error('Failed to save registry:', err)
  }
}

// ============================================================================
// Feed Sites
// ============================================================================

/**
 * Get all feed sites
 */
export function getFeedSites(): FeedSite[] {
  return getRegistry().feedSites
}

/**
 * Get a feed site by name/topic
 */
export function getFeedSiteByName(name: string): FeedSite | undefined {
  return getFeedSites().find(s => s.name === name)
}

/**
 * Save or update a feed site
 */
export function saveFeedSite(site: Omit<FeedSite, 'type'>): void {
  const registry = getRegistry()
  const existingIndex = registry.feedSites.findIndex(s => s.name === site.name)
  
  const feedSite: FeedSite = { ...site, type: 'feed' }
  
  if (existingIndex >= 0) {
    registry.feedSites[existingIndex] = feedSite
  } else {
    registry.feedSites.push(feedSite)
  }
  
  // Sort by last published (most recent first)
  registry.feedSites.sort((a, b) => b.lastPublished - a.lastPublished)
  
  saveRegistry(registry)
}

/**
 * Remove a feed site
 */
export function removeFeedSite(name: string): void {
  const registry = getRegistry()
  registry.feedSites = registry.feedSites.filter(s => s.name !== name)
  saveRegistry(registry)
}

// ============================================================================
// Simple Uploads
// ============================================================================

/**
 * Get all simple uploads
 */
export function getSimpleUploads(): SimpleUpload[] {
  return getRegistry().simpleUploads
}

/**
 * Save a simple upload
 */
export function saveSimpleUpload(upload: Omit<SimpleUpload, 'type'>): void {
  const registry = getRegistry()
  
  const simpleUpload: SimpleUpload = { ...upload, type: 'simple' }
  
  // Add to front of list
  registry.simpleUploads.unshift(simpleUpload)
  
  // Keep only last N
  if (registry.simpleUploads.length > MAX_SIMPLE_UPLOADS) {
    registry.simpleUploads = registry.simpleUploads.slice(0, MAX_SIMPLE_UPLOADS)
  }
  
  saveRegistry(registry)
}

/**
 * Remove a simple upload
 */
export function removeSimpleUpload(reference: string): void {
  const registry = getRegistry()
  registry.simpleUploads = registry.simpleUploads.filter(u => u.reference !== reference)
  saveRegistry(registry)
}

// ============================================================================
// Utility
// ============================================================================

/**
 * Clear entire registry
 */
export function clearRegistry(): void {
  localStorage.removeItem(REGISTRY_KEY)
}

/**
 * Migrate from old storage format (if exists)
 */
export function migrateOldStorage(): void {
  const oldKey = 'swarm-cities-sites'
  const oldData = localStorage.getItem(oldKey)
  
  if (oldData) {
    try {
      const oldSites = JSON.parse(oldData)
      const registry = getRegistry()
      
      // Migrate old sites to new format
      for (const site of oldSites) {
        if (!registry.feedSites.some(s => s.name === site.topic)) {
          registry.feedSites.push({
            type: 'feed',
            name: site.topic,
            feedManifest: site.feedManifest,
            ownerAddress: site.ownerAddress,
            lastPublished: site.lastPublished,
            permanentUrl: site.permanentUrl,
          })
        }
      }
      
      saveRegistry(registry)
      
      // Remove old storage
      localStorage.removeItem(oldKey)
      console.log('Migrated old site storage to new registry format')
    } catch (err) {
      console.error('Failed to migrate old storage:', err)
    }
  }
}

/**
 * Format date for display
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return 'Today'
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString()
  }
}

/**
 * Truncate a reference for display
 */
export function truncateRef(ref: string, length = 8): string {
  if (ref.length <= length * 2) return ref
  return `${ref.slice(0, length)}...${ref.slice(-length)}`
}

