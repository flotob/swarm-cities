import { useState, useEffect, useCallback } from 'react'
import {
  getRegistry,
  removeFeedSite,
  removeSimpleUpload,
  formatDate,
  truncateRef,
  type FeedSite,
  type SimpleUpload,
} from '../../services/registry'
import './Sidebar.css'

interface SidebarProps {
  onSelectSite?: (siteName: string) => void
  selectedSite?: string | null
  onPublish?: () => void
}

export function Sidebar({ onSelectSite, selectedSite, onPublish }: SidebarProps) {
  const [feedSites, setFeedSites] = useState<FeedSite[]>([])
  const [simpleUploads, setSimpleUploads] = useState<SimpleUpload[]>([])
  const [isCollapsed, setIsCollapsed] = useState(false)
  
  // Load registry
  const loadRegistry = useCallback(() => {
    const registry = getRegistry()
    setFeedSites(registry.feedSites)
    setSimpleUploads(registry.simpleUploads)
  }, [])
  
  useEffect(() => {
    loadRegistry()
    
    // Listen for storage changes (from other tabs or publish modal)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'swarm-cities-registry') {
        loadRegistry()
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    
    // Also poll periodically for same-tab updates
    const interval = setInterval(loadRegistry, 2000)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [loadRegistry])
  
  const handleCopyUrl = (url: string, e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(url)
  }
  
  const handleOpenUrl = (url: string, e: React.MouseEvent) => {
    e.stopPropagation()
    // For bzz:// URLs, just copy since we can't open in regular browser
    navigator.clipboard.writeText(url)
    alert('URL copied! Open it in Freedom Browser.')
  }
  
  const handleRemoveFeedSite = (name: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(`Remove "${name}" from your sites list? This won't delete it from Swarm.`)) {
      removeFeedSite(name)
      loadRegistry()
      if (selectedSite === name && onSelectSite) {
        onSelectSite('')
      }
    }
  }
  
  const handleRemoveSimpleUpload = (reference: string, e: React.MouseEvent) => {
    e.stopPropagation()
    removeSimpleUpload(reference)
    loadRegistry()
  }
  
  const handleSelectSite = (site: FeedSite) => {
    if (onSelectSite) {
      // Toggle selection
      if (selectedSite === site.name) {
        onSelectSite('')
      } else {
        onSelectSite(site.name)
      }
    }
  }
  
  const hasContent = feedSites.length > 0 || simpleUploads.length > 0
  
  if (isCollapsed) {
    return (
      <div className="sidebar collapsed">
        <button 
          className="sidebar-toggle"
          onClick={() => setIsCollapsed(false)}
          title="Expand sidebar"
        >
          ▶
        </button>
      </div>
    )
  }
  
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>My Sites</h3>
        <button 
          className="sidebar-toggle"
          onClick={() => setIsCollapsed(true)}
          title="Collapse sidebar"
        >
          ◀
        </button>
      </div>
      
      {!hasContent && (
        <div className="sidebar-empty">
          <p>No sites yet</p>
          <p className="hint">Publish your first site to see it here</p>
          {onPublish && (
            <button className="publish-hint-btn" onClick={onPublish}>
              🚀 Publish
            </button>
          )}
        </div>
      )}
      
      {feedSites.length > 0 && (
        <div className="sidebar-section">
          <h4 className="section-title">
            <span className="section-icon">🔗</span>
            Feed Sites
          </h4>
          <div className="site-list">
            {feedSites.map(site => (
              <div 
                key={site.name}
                className={`site-card ${selectedSite === site.name ? 'selected' : ''}`}
                onClick={() => handleSelectSite(site)}
              >
                <div className="site-card-header">
                  <span className="site-name">{site.name}</span>
                  <button 
                    className="site-action remove"
                    onClick={(e) => handleRemoveFeedSite(site.name, e)}
                    title="Remove from list"
                  >
                    ×
                  </button>
                </div>
                <div className="site-meta">
                  <span className="site-date">{formatDate(site.lastPublished)}</span>
                </div>
                <div className="site-url" title={site.permanentUrl}>
                  <code>{truncateRef(site.feedManifest, 6)}</code>
                </div>
                <div className="site-actions">
                  <button 
                    className="site-action"
                    onClick={(e) => handleCopyUrl(site.permanentUrl, e)}
                    title="Copy URL"
                  >
                    📋
                  </button>
                  <button 
                    className="site-action"
                    onClick={(e) => handleOpenUrl(site.permanentUrl, e)}
                    title="Open in browser"
                  >
                    🔗
                  </button>
                </div>
                {selectedSite === site.name && (
                  <div className="site-selected-hint">
                    Click "Publish" to update this site
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {simpleUploads.length > 0 && (
        <div className="sidebar-section">
          <h4 className="section-title">
            <span className="section-icon">📤</span>
            Recent Uploads
          </h4>
          <div className="site-list">
            {simpleUploads.map(upload => (
              <div key={upload.reference} className="site-card simple">
                <div className="site-card-header">
                  <span className="site-name">{truncateRef(upload.reference, 6)}</span>
                  <button 
                    className="site-action remove"
                    onClick={(e) => handleRemoveSimpleUpload(upload.reference, e)}
                    title="Remove from list"
                  >
                    ×
                  </button>
                </div>
                <div className="site-meta">
                  <span className="site-date">{formatDate(upload.uploadedAt)}</span>
                  <span className="site-files">{upload.fileCount} files</span>
                </div>
                <div className="site-actions">
                  <button 
                    className="site-action"
                    onClick={(e) => handleCopyUrl(upload.url, e)}
                    title="Copy URL"
                  >
                    📋
                  </button>
                  <button 
                    className="site-action"
                    onClick={(e) => handleOpenUrl(upload.url, e)}
                    title="Open in browser"
                  >
                    🔗
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

