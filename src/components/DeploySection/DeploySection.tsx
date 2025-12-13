import { useState, useEffect } from 'react'
import {
  checkDeployAvailable,
  deploySelf,
  getSwarmCitiesUrl,
  type DeployStatus,
  type DeployProgress,
} from '../../services/selfDeploy'
import './DeploySection.css'

export function DeploySection() {
  const [status, setStatus] = useState<DeployStatus | null>(null)
  const [isDeploying, setIsDeploying] = useState(false)
  const [progress, setProgress] = useState<DeployProgress | null>(null)
  const [existingUrl, setExistingUrl] = useState<string | null>(null)
  
  useEffect(() => {
    checkDeployAvailable().then(setStatus)
    setExistingUrl(getSwarmCitiesUrl())
  }, [])
  
  const handleDeploy = async () => {
    if (!status?.manifest) return
    
    setIsDeploying(true)
    setProgress({ stage: 'fetching', current: 0, total: status.manifest.fileCount })
    
    try {
      await deploySelf(status.manifest, setProgress)
      // Refresh existing URL
      setExistingUrl(getSwarmCitiesUrl())
    } catch (error) {
      console.error('Deploy failed:', error)
    } finally {
      setIsDeploying(false)
    }
  }
  
  const handleCopyUrl = () => {
    if (progress?.stage === 'done') {
      navigator.clipboard.writeText(progress.result.permanentUrl || '')
    } else if (existingUrl) {
      navigator.clipboard.writeText(existingUrl)
    }
  }
  
  // Don't show if no manifest (dev mode without build)
  if (!status?.manifest) {
    return null
  }
  
  const isUpdate = !!existingUrl
  
  return (
    <div className="deploy-section">
      <div className="deploy-header">
        <span className="deploy-icon">🚀</span>
        <h3>Deploy Swarm Cities</h3>
      </div>
      
      {!isDeploying && progress?.stage !== 'done' && (
        <>
          <p className="deploy-description">
            {isUpdate 
              ? 'Update Swarm Cities on the Swarm network.'
              : 'Deploy this app to the Swarm network for permanent, decentralized hosting.'
            }
          </p>
          
          <div className="deploy-info">
            <div className="info-row">
              <span className="info-label">Version</span>
              <span className="info-value">{status.manifest.version}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Files</span>
              <span className="info-value">{status.manifest.fileCount}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Size</span>
              <span className="info-value">{formatSize(status.manifest.totalSize)}</span>
            </div>
          </div>
          
          {existingUrl && (
            <div className="existing-deployment">
              <span className="existing-label">Current deployment:</span>
              <code className="existing-url">{truncateUrl(existingUrl)}</code>
              <button className="copy-btn" onClick={handleCopyUrl} title="Copy URL">📋</button>
            </div>
          )}
          
          {!status.hasSwarm && (
            <p className="deploy-warning">
              ⚠️ Swarm not available. Open in Freedom Browser to deploy.
            </p>
          )}
          
          <button 
            className="deploy-button"
            onClick={handleDeploy}
            disabled={!status.available}
          >
            {isUpdate ? '🔄 Update on Swarm' : '🚀 Deploy to Swarm'}
          </button>
        </>
      )}
      
      {isDeploying && progress && (
        <div className="deploy-progress">
          {progress.stage === 'fetching' && (
            <>
              <div className="progress-spinner"></div>
              <p>Fetching files... {progress.current}/{progress.total}</p>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </>
          )}
          
          {progress.stage === 'uploading' && (
            <>
              <div className="progress-spinner"></div>
              <p>Uploading to Swarm...</p>
            </>
          )}
          
          {progress.stage === 'creating-feed' && (
            <>
              <div className="progress-spinner"></div>
              <p>Creating feed...</p>
            </>
          )}
          
          {progress.stage === 'error' && (
            <div className="deploy-error">
              <p>❌ Deploy failed: {progress.error}</p>
              <button className="retry-button" onClick={handleDeploy}>
                Try Again
              </button>
            </div>
          )}
        </div>
      )}
      
      {progress?.stage === 'done' && (
        <div className="deploy-success">
          <p className="success-message">
            ✅ {isUpdate ? 'Updated!' : 'Deployed!'} Swarm Cities is live on Swarm
          </p>
          
          <div className="result-url">
            <code>{progress.result.permanentUrl}</code>
            <button className="copy-btn" onClick={handleCopyUrl} title="Copy URL">📋</button>
          </div>
          
          <p className="result-hint">
            Open this URL in Freedom Browser to use the decentralized version.
          </p>
        </div>
      )}
    </div>
  )
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function truncateUrl(url: string): string {
  // bzz://abc123...def456/
  const match = url.match(/bzz:\/\/([a-f0-9]+)\//)
  if (match && match[1].length > 16) {
    const ref = match[1]
    return `bzz://${ref.slice(0, 8)}...${ref.slice(-8)}/`
  }
  return url
}

