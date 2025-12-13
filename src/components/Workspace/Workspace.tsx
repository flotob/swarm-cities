import { useState, useCallback } from 'react'
import { Sidebar } from '../Sidebar'
import { FileManager } from '../FileManager'
import { Editor } from '../Editor'
import { Toolbar } from '../Toolbar'
import './Workspace.css'

export function Workspace() {
  const [selectedSite, setSelectedSite] = useState<string | null>(null)
  const [showPublishModal, setShowPublishModal] = useState(false)
  
  const handleSelectSite = useCallback((siteName: string) => {
    setSelectedSite(siteName || null)
  }, [])
  
  const handlePublish = useCallback(() => {
    setShowPublishModal(true)
  }, [])
  
  const handleClosePublish = useCallback(() => {
    setShowPublishModal(false)
  }, [])
  
  return (
    <div className="workspace">
      <Sidebar 
        onSelectSite={handleSelectSite}
        selectedSite={selectedSite}
        onPublish={handlePublish}
      />
      <FileManager />
      <div className="workspace-main">
        <Toolbar 
          selectedSite={selectedSite}
          showPublishModal={showPublishModal}
          onOpenPublish={handlePublish}
          onClosePublish={handleClosePublish}
        />
        <div className="workspace-editor">
          <Editor />
        </div>
      </div>
    </div>
  )
}
