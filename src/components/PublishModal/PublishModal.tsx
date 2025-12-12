import { useState } from 'react'
import { useFileStore } from '../../store/fileStore'
import { useBeeContext } from '../../context/BeeContext'
import { 
  uploadSite, 
  projectFilesToFileArray, 
  getBzzUrl,
  isSwarmError,
  getSwarmErrorMessage,
  SwarmErrorCodes,
  hasWindowSwarm,
} from '../../services/swarm'
import './PublishModal.css'

type PublishState = 'ready' | 'uploading' | 'success' | 'error'

interface PublishModalProps {
  onClose: () => void
}

export function PublishModal({ onClose }: PublishModalProps) {
  const [state, setState] = useState<PublishState>('ready')
  const [progress, setProgress] = useState('')
  const [result, setResult] = useState<{ reference: string; url: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const { status, nodeInfo } = useBeeContext()
  const { getAllFiles, markAllSaved } = useFileStore()
  
  const files = getAllFiles()
  const isConnected = status === 'connected'
  const hasIndex = files.some(f => f.path === 'index.html')
  
  const handlePublish = async () => {
    if (!isConnected) {
      setError('Not connected to Swarm. Please wait for connection.')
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
      
      setProgress('Uploading to Swarm...')
      
      // Upload to Swarm
      const uploadResult = await uploadSite(fileArray, {
        indexDocument: 'index.html',
        errorDocument: files.some(f => f.path === '404.html') ? '404.html' : undefined,
      })
      
      // Success!
      const url = getBzzUrl(uploadResult.reference)
      setResult({
        reference: uploadResult.reference,
        url,
      })
      setState('success')
      
      // Mark all files as saved
      markAllSaved()
      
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
    if (result) {
      navigator.clipboard.writeText(result.url)
    }
  }
  
  const handleCopyReference = () => {
    if (result) {
      navigator.clipboard.writeText(result.reference)
    }
  }
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {state === 'ready' && '🚀 Publish to Swarm'}
            {state === 'uploading' && '📤 Publishing...'}
            {state === 'success' && '✅ Published!'}
            {state === 'error' && '❌ Publish Failed'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-content">
          {state === 'ready' && (
            <>
              <p className="modal-description">
                Your site will be uploaded to the Swarm decentralized network.
                {nodeInfo.provider === 'window.swarm' 
                  ? ' Publishing via Freedom Browser.'
                  : ' Publishing via local Bee node.'}
              </p>
              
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
                  disabled={!isConnected || !hasIndex}
                >
                  Publish Now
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
                Your site is now live on the Swarm network!
              </p>
              
              <div className="result-section">
                <label>Site URL</label>
                <div className="result-value">
                  <code>{result.url}</code>
                  <button className="copy-button" onClick={handleCopyUrl} title="Copy URL">
                    📋
                  </button>
                </div>
              </div>
              
              <div className="result-section">
                <label>Swarm Reference</label>
                <div className="result-value">
                  <code className="reference">{result.reference}</code>
                  <button className="copy-button" onClick={handleCopyReference} title="Copy reference">
                    📋
                  </button>
                </div>
              </div>
              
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

