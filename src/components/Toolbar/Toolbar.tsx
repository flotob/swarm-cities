import { useState } from 'react'
import { useFileStore } from '../../store/fileStore'
import { useBeeContext } from '../../context/BeeContext'
import { PublishModal } from '../PublishModal'
import './Toolbar.css'

export function Toolbar() {
  const [showPublishModal, setShowPublishModal] = useState(false)
  const { status } = useBeeContext()
  const { getAllFiles, hasUnsavedChanges } = useFileStore()
  
  const files = getAllFiles()
  const hasFiles = files.length > 0
  const hasIndex = files.some(f => f.path === 'index.html')
  
  const canPublish = hasFiles && hasIndex
  
  return (
    <>
      <div className="toolbar">
        <div className="toolbar-left">
          <span className="toolbar-info">
            {files.length} file{files.length !== 1 ? 's' : ''}
            {hasUnsavedChanges() && <span className="unsaved-badge">• Unsaved changes</span>}
          </span>
        </div>
        
        <div className="toolbar-right">
          {!hasIndex && hasFiles && (
            <span className="toolbar-warning">
              ⚠️ Missing index.html
            </span>
          )}
          
          <button
            className="publish-button"
            onClick={() => setShowPublishModal(true)}
            disabled={!canPublish}
            title={
              !hasFiles 
                ? 'Add files to publish' 
                : !hasIndex 
                  ? 'Create an index.html file' 
                  : 'Publish to Swarm'
            }
          >
            <span className="publish-icon">🚀</span>
            Publish to Swarm
          </button>
        </div>
      </div>
      
      {showPublishModal && (
        <PublishModal 
          onClose={() => setShowPublishModal(false)} 
        />
      )}
    </>
  )
}

