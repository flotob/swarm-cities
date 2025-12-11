import { useState, useRef } from 'react'
import { useFileStore } from '../../store/fileStore'
import { FileTreeNode } from '../../types/files'
import { getFileIcon, getFolderIcon, formatFileSize } from '../../utils/fileUtils'
import './FileManager.css'

export function FileManager() {
  const {
    getFileTree,
    selectedFileId,
    selectFile,
    expandedFolders,
    toggleFolder,
    createFile,
    uploadFile,
    deleteFile,
    renameFile,
    loadStarterTemplate,
    getAllFiles,
  } = useFileStore()
  
  const [isCreatingFile, setIsCreatingFile] = useState(false)
  const [newFileName, setNewFileName] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; nodeId?: string } | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const tree = getFileTree()
  const files = getAllFiles()
  
  const handleCreateFile = () => {
    if (!newFileName.trim()) return
    
    const created = createFile({ path: newFileName.trim() })
    if (created) {
      setIsCreatingFile(false)
      setNewFileName('')
    }
  }
  
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files
    if (!fileList) return
    
    for (const file of Array.from(fileList)) {
      await uploadFile(file)
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }
  
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    const items = e.dataTransfer.items
    if (!items) return
    
    for (const item of Array.from(items)) {
      if (item.kind === 'file') {
        const file = item.getAsFile()
        if (file) {
          await uploadFile(file)
        }
      }
    }
  }
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }
  
  const handleRename = (id: string, currentPath: string) => {
    setRenamingId(id)
    setRenameValue(currentPath)
  }
  
  const submitRename = () => {
    if (renamingId && renameValue.trim()) {
      renameFile(renamingId, renameValue.trim())
    }
    setRenamingId(null)
    setRenameValue('')
  }
  
  const handleContextMenu = (e: React.MouseEvent, nodeId?: string) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, nodeId })
  }
  
  const closeContextMenu = () => setContextMenu(null)
  
  const renderNode = (node: FileTreeNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path)
    const isSelected = node.file?.id === selectedFileId
    const isRenaming = node.file?.id === renamingId
    
    if (node.isDirectory) {
      return (
        <div key={node.path} className="file-tree-node">
          <div
            className="file-tree-item folder"
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
            onClick={() => toggleFolder(node.path)}
          >
            <span className="file-icon">{getFolderIcon(isExpanded)}</span>
            <span className="file-name">{node.name}</span>
          </div>
          {isExpanded && node.children && (
            <div className="folder-children">
              {node.children.map(child => renderNode(child, depth + 1))}
            </div>
          )}
        </div>
      )
    }
    
    return (
      <div
        key={node.path}
        className={`file-tree-item file ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => node.file && selectFile(node.file.id)}
        onContextMenu={(e) => handleContextMenu(e, node.file?.id)}
      >
        <span className="file-icon">{getFileIcon(node.name, node.file?.mimeType)}</span>
        {isRenaming ? (
          <input
            type="text"
            className="rename-input"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={submitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitRename()
              if (e.key === 'Escape') setRenamingId(null)
            }}
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <>
            <span className="file-name">{node.name}</span>
            {node.file?.isDirty && <span className="dirty-indicator">•</span>}
          </>
        )}
      </div>
    )
  }
  
  return (
    <div 
      className="file-manager"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={closeContextMenu}
    >
      <div className="file-manager-header">
        <h3>Files</h3>
        <div className="file-manager-actions">
          <button 
            className="icon-button" 
            onClick={() => setIsCreatingFile(true)}
            title="New file"
          >
            +
          </button>
          <button 
            className="icon-button" 
            onClick={() => fileInputRef.current?.click()}
            title="Upload files"
          >
            ↑
          </button>
        </div>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden-input"
        onChange={handleUpload}
      />
      
      {isCreatingFile && (
        <div className="new-file-input">
          <input
            type="text"
            placeholder="filename.html"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateFile()
              if (e.key === 'Escape') {
                setIsCreatingFile(false)
                setNewFileName('')
              }
            }}
            autoFocus
          />
          <button onClick={handleCreateFile}>Create</button>
          <button onClick={() => { setIsCreatingFile(false); setNewFileName('') }}>
            ✕
          </button>
        </div>
      )}
      
      <div className="file-tree">
        {tree.length === 0 ? (
          <div className="empty-state">
            <p>No files yet</p>
            <button 
              onClick={(e) => {
                e.stopPropagation()
                loadStarterTemplate()
              }} 
              className="starter-button"
            >
              Load Starter Template
            </button>
            <p className="hint">or drag & drop files here</p>
          </div>
        ) : (
          tree.map(node => renderNode(node))
        )}
      </div>
      
      {files.length > 0 && (
        <div className="file-manager-footer">
          <span>{files.length} file{files.length !== 1 ? 's' : ''}</span>
          <span>{formatFileSize(files.reduce((sum, f) => sum + f.size, 0))}</span>
        </div>
      )}
      
      {contextMenu && (
        <div 
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {contextMenu.nodeId && (
            <>
              <button onClick={() => {
                const file = useFileStore.getState().getFile(contextMenu.nodeId!)
                if (file) handleRename(file.id, file.path)
                closeContextMenu()
              }}>
                Rename
              </button>
              <button onClick={() => {
                if (contextMenu.nodeId) deleteFile(contextMenu.nodeId)
                closeContextMenu()
              }} className="danger">
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

