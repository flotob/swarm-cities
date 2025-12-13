import { useState, useEffect } from 'react'
import { useFileStore } from '../../store/fileStore'
import { useBeeContext } from '../../context/BeeContext'
import { 
  publishWithFeed,
  publishSimple,
  projectFilesToFileArray, 
  isSwarmError,
  getSwarmErrorMessage,
  SwarmErrorCodes,
  hasWindowSwarm,
  generateTopic,
  isValidTopic,
  type PublishResult,
} from '../../services/swarm'
import {
  getFeedSites,
  getFeedSiteByName,
  migrateOldStorage,
  type FeedSite,
} from '../../services/registry'
import './PublishModal.css'

type PublishState = 'ready' | 'uploading' | 'success' | 'error'
type PublishMode = 'feed' | 'simple'

interface PublishModalProps {
  onClose: () => void
  preselectedSite?: string // Topic name of site to update
}

export function PublishModal({ onClose, preselectedSite }: PublishModalProps) {
  const [state, setState] = useState<PublishState>('ready')
  const [progress, setProgress] = useState('')
  const [result, setResult] = useState<PublishResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Publishing mode
  const [mode, setMode] = useState<PublishMode>('feed')
  
  // Site name / topic (for feed mode)
  const [siteName, setSiteName] = useState('')
  const [topic, setTopic] = useState('')
  const [existingSite, setExistingSite] = useState<FeedSite | null>(null)
  const [savedSites, setSavedSites] = useState<FeedSite[]>([])
  
  const { status, nodeInfo } = useBeeContext()
  const { getAllFiles, markAllSaved } = useFileStore()
  
  const files = getAllFiles()
  const isConnected = status === 'connected'
  const hasIndex = files.some(f => f.path === 'index.html')
  const canUseFeed = hasWindowSwarm()
  
  // Migrate old storage format on first mount
  useEffect(() => {
    migrateOldStorage()
  }, [])
  
  // Load saved sites on mount
  useEffect(() => {
    setSavedSites(getFeedSites())
    
    // If preselected site, set it
    if (preselectedSite) {
      const site = getFeedSiteByName(preselectedSite)
      if (site) {
        setSiteName(site.name)
        setTopic(site.name)
        setExistingSite(site)
        setMode('feed')
      }
    }
  }, [preselectedSite])
  
  // Update topic when site name changes
  useEffect(() => {
    const newTopic = generateTopic(siteName)
    setTopic(newTopic)
    
    // Check if this topic already exists
    if (newTopic) {
      const existing = getFeedSiteByName(newTopic)
      setExistingSite(existing || null)
    } else {
      setExistingSite(null)
    }
  }, [siteName])
  
  const handleSelectExistingSite = (site: FeedSite) => {
    setSiteName(site.name)
    setTopic(site.name)
    setExistingSite(site)
    setMode('feed')
  }
  
  const handlePublish = async () => {
    if (!isConnected) {
      setError('Not connected to Swarm. Please wait for connection.')
      return
    }
    
    if (mode === 'feed' && (!topic || !isValidTopic(topic))) {
      setError('Please enter a valid site name (letters, numbers, and hyphens only).')
      return
    }
    
    setState('uploading')
    setProgress('Preparing files...')
    setError(null)
    
    try {
      // Convert project files to File objects
      const fileArray = projectFilesToFileArray(
        files.map(f => ({
          path: f.path,
          content: f.content,
          mimeType: f.mimeType,
          isBinary: f.isBinary,
        }))
      )
      
      let publishResult: PublishResult
      
      if (mode === 'feed') {
        if (canUseFeed) {
          setProgress('Uploading to Swarm...')
        } else {
          setProgress('Uploading to Swarm (without persistent URL)...')
        }
        
        publishResult = await publishWithFeed(fileArray, topic, {
          indexDocument: 'index.html',
          errorDocument: files.some(f => f.path === '404.html') ? '404.html' : undefined,
        })
      } else {
        setProgress('Uploading to Swarm...')
        
        publishResult = await publishSimple(fileArray, {
          indexDocument: 'index.html',
          errorDocument: files.some(f => f.path === '404.html') ? '404.html' : undefined,
        })
      }
      
      // Success!
      setResult(publishResult)
      setState('success')
      
      // Mark all files as saved
      markAllSaved()
      
      // Refresh saved sites
      setSavedSites(getFeedSites())
      
    } catch (err) {
      console.error('Publish error:', err)
      
      let errorMessage = 'Failed to publish'
      
      if (isSwarmError(err)) {
        errorMessage = getSwarmErrorMessage(err.code)
        
        // Special handling for specific errors
        if (err.code === SwarmErrorCodes.NO_STAMP) {
          if (hasWindowSwarm()) {
            errorMessage = 'No postage stamp available. Please purchase one in your browser settings.'
          } else {
            errorMessage = 'No postage stamp configured. For local development, set localStorage "dev-batch-id" to your stamp batch ID.'
          }
        }
      } else if (err instanceof Error) {
        errorMessage = err.message
      }
      
      setError(errorMessage)
      setState('error')
    }
  }
  
  const handleCopyUrl = () => {
    if (result?.permanentUrl) {
      navigator.clipboard.writeText(result.permanentUrl)
    }
  }
  
  const handleCopyReference = () => {
    if (result?.contentReference) {
      navigator.clipboard.writeText(result.contentReference)
    }
  }
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {state === 'ready' && '🚀 Publish to Swarm'}
            {state === 'uploading' && '📤 Publishing...'}
            {state === 'success' && (result?.isUpdate ? '✅ Site Updated!' : '✅ Site Published!')}
            {state === 'error' && '❌ Publish Failed'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-content">
          {state === 'ready' && (
            <>
              {/* Publishing mode toggle */}
              <div className="mode-toggle">
                <label className={`mode-option ${mode === 'feed' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="mode"
                    value="feed"
                    checked={mode === 'feed'}
                    onChange={() => setMode('feed')}
                  />
                  <span className="mode-icon">🔗</span>
                  <span className="mode-label">Permanent URL</span>
                  <span className="mode-desc">Same URL survives updates</span>
                </label>
                
                <label className={`mode-option ${mode === 'simple' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="mode"
                    value="simple"
                    checked={mode === 'simple'}
                    onChange={() => setMode('simple')}
                  />
                  <span className="mode-icon">📤</span>
                  <span className="mode-label">Quick Upload</span>
                  <span className="mode-desc">New URL each time, no signing</span>
                </label>
              </div>
              
              {mode === 'feed' && (
                <>
                  <p className="modal-description">
                    {canUseFeed 
                      ? 'Your site will be published with a permanent URL that stays the same when you update.'
                      : 'Publishing to local Bee node. Note: Permanent URLs require Freedom Browser.'}
                  </p>
                  
                  {/* Site name input */}
                  <div className="input-group">
                    <label htmlFor="site-name">Site Name</label>
                    <input
                      id="site-name"
                      type="text"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      placeholder="my-awesome-site"
                      className="site-name-input"
                      autoFocus
                    />
                    {topic && (
                      <span className="topic-preview">
                        Topic: <code>{topic}</code>
                        {existingSite && <span className="update-badge">Will update existing site</span>}
                      </span>
                    )}
                  </div>
                  
                  {/* Existing sites */}
                  {savedSites.length > 0 && (
                    <div className="existing-sites">
                      <label>Or update an existing site:</label>
                      <div className="sites-list">
                        {savedSites.map(site => (
                          <button
                            key={site.name}
                            className={`site-item ${topic === site.name ? 'selected' : ''}`}
                            onClick={() => handleSelectExistingSite(site)}
                          >
                            <span className="site-topic">{site.name}</span>
                            <span className="site-date">
                              {new Date(site.lastPublished).toLocaleDateString()}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              
              {mode === 'simple' && (
                <p className="modal-description">
                  Quick upload creates a unique URL for this version. Each publish gets a new URL.
                  <br />
                  <span className="hint">Best for testing or one-time shares.</span>
                </p>
              )}
              
              <div className="publish-summary">
                <div className="summary-item">
                  <span className="summary-label">Files</span>
                  <span className="summary-value">{files.length}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Entry Point</span>
                  <span className="summary-value">
                    {hasIndex ? 'index.html ✓' : 'Missing ⚠️'}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Mode</span>
                  <span className="summary-value">
                    {mode === 'feed' ? (existingSite ? 'Update existing' : 'New feed') : 'Quick upload'}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Connection</span>
                  <span className="summary-value">
                    {isConnected ? (
                      nodeInfo.provider === 'window.swarm' ? 'Swarm Ready ✓' : 'Bee Connected ✓'
                    ) : (
                      'Offline ⚠️'
                    )}
                  </span>
                </div>
              </div>
              
              {!isConnected && (
                <div className="publish-warning">
                  ⚠️ Not connected to Swarm. Please wait for connection or check your setup.
                </div>
              )}
              
              <div className="modal-actions">
                <button className="secondary-button" onClick={onClose}>
                  Cancel
                </button>
                <button 
                  className="primary-button" 
                  onClick={handlePublish}
                  disabled={!isConnected || !hasIndex || (mode === 'feed' && !topic)}
                >
                  {mode === 'feed' 
                    ? (existingSite ? 'Update Site' : 'Publish Site')
                    : 'Upload Now'
                  }
                </button>
              </div>
            </>
          )}
          
          {state === 'uploading' && (
            <div className="publish-progress">
              <div className="spinner"></div>
              <p>{progress}</p>
              <p className="progress-hint">This may take a moment...</p>
            </div>
          )}
          
          {state === 'success' && result && (
            <>
              <p className="success-message">
                {result.mode === 'feed' 
                  ? (result.isUpdate 
                      ? 'Your site has been updated! The URL remains the same.'
                      : 'Your site is now live with a permanent URL!')
                  : 'Your site has been uploaded to Swarm!'}
              </p>
              
              <div className="result-section">
                <label>
                  {result.feedReference ? 'Permanent Site URL' : 'Site URL'}
                </label>
                <div className="result-value">
                  <code>{result.permanentUrl}</code>
                  <button className="copy-button" onClick={handleCopyUrl} title="Copy URL">
                    📋
                  </button>
                </div>
                {result.feedReference && (
                  <p className="result-hint">
                    ✨ This URL is permanent — it will always show your latest content.
                  </p>
                )}
                {result.mode === 'simple' && (
                  <p className="result-hint">
                    ⚡ Quick upload URL. This URL points to this exact version.
                  </p>
                )}
              </div>
              
              <div className="result-section">
                <label>Content Reference</label>
                <div className="result-value">
                  <code className="reference">{result.contentReference}</code>
                  <button className="copy-button" onClick={handleCopyReference} title="Copy reference">
                    📋
                  </button>
                </div>
              </div>
              
              {result.ownerAddress && (
                <div className="result-section">
                  <label>Owner</label>
                  <div className="result-value">
                    <code className="reference">{result.ownerAddress}</code>
                  </div>
                </div>
              )}
              
              <p className="result-note">
                Share this URL with anyone using a Swarm-enabled browser to view your site.
              </p>
              
              <div className="modal-actions">
                <button className="primary-button" onClick={onClose}>
                  Done
                </button>
              </div>
            </>
          )}
          
          {state === 'error' && (
            <>
              <div className="error-message">
                <p>{error}</p>
              </div>
              
              <div className="modal-actions">
                <button className="secondary-button" onClick={onClose}>
                  Cancel
                </button>
                <button className="primary-button" onClick={handlePublish}>
                  Try Again
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
