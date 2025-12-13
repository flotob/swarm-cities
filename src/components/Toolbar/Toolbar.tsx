import { useFileStore } from '../../store/fileStore'
import { PublishModal } from '../PublishModal'
import './Toolbar.css'

interface ToolbarProps {
  selectedSite: string | null
  showPublishModal: boolean
  onOpenPublish: () => void
  onClosePublish: () => void
}

export function Toolbar({ selectedSite, showPublishModal, onOpenPublish, onClosePublish }: ToolbarProps) {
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
          
          {selectedSite && (
            <span className="selected-site-badge">
              Updating: <strong>{selectedSite}</strong>
            </span>
          )}
        </div>
        
        <div className="toolbar-right">
          {!hasIndex && hasFiles && (
            <span className="toolbar-warning">
              ⚠️ Missing index.html
            </span>
          )}
          
          <button
            className="publish-button"
            onClick={onOpenPublish}
            disabled={!canPublish}
            title={
              !hasFiles 
                ? 'Add files to publish' 
                : !hasIndex 
                  ? 'Create an index.html file' 
                  : selectedSite
                    ? `Update ${selectedSite}`
                    : 'Publish to Swarm'
            }
          >
            <span className="publish-icon">🚀</span>
            {selectedSite ? `Update ${selectedSite}` : 'Publish to Swarm'}
          </button>
        </div>
      </div>
      
      {showPublishModal && (
        <PublishModal 
          onClose={onClosePublish}
          preselectedSite={selectedSite || undefined}
        />
      )}
    </>
  )
}
