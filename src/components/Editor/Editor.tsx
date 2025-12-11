import { useEffect, useRef } from 'react'
import { useFileStore } from '../../store/fileStore'
import { getFileIcon, formatFileSize } from '../../utils/fileUtils'
import './Editor.css'

export function Editor() {
  const { getSelectedFile, updateFileContent, getAllFiles, selectFile } = useFileStore()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const selectedFile = getSelectedFile()
  const allFiles = getAllFiles()
  
  // Find open files (for tabs - just using selected for now, can expand later)
  const openFiles = selectedFile ? [selectedFile] : []
  
  useEffect(() => {
    // Focus textarea when file changes
    if (selectedFile && !selectedFile.isBinary && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [selectedFile?.id])
  
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (selectedFile) {
      updateFileContent(selectedFile.id, e.target.value)
    }
  }
  
  // Handle Tab key for indentation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const value = textarea.value
      
      // Insert 2 spaces for tab
      const newValue = value.substring(0, start) + '  ' + value.substring(end)
      
      if (selectedFile) {
        updateFileContent(selectedFile.id, newValue)
        // Set cursor position after the inserted spaces
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2
        })
      }
    }
  }
  
  if (allFiles.length === 0) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <span className="editor-empty-icon">📝</span>
          <h3>No files yet</h3>
          <p>Create a file or load the starter template to begin editing.</p>
        </div>
      </div>
    )
  }
  
  if (!selectedFile) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <span className="editor-empty-icon">👈</span>
          <h3>Select a file</h3>
          <p>Choose a file from the sidebar to start editing.</p>
        </div>
      </div>
    )
  }
  
  if (selectedFile.isBinary) {
    // Show preview for images
    if (selectedFile.mimeType.startsWith('image/')) {
      const src = `data:${selectedFile.mimeType};base64,${selectedFile.content}`
      return (
        <div className="editor-preview">
          <div className="editor-tabs">
            <div className="editor-tab active">
              <span className="tab-icon">{getFileIcon(selectedFile.path, selectedFile.mimeType)}</span>
              <span className="tab-name">{selectedFile.path}</span>
            </div>
          </div>
          <div className="preview-container">
            <img src={src} alt={selectedFile.path} className="preview-image" />
            <div className="preview-info">
              <span>{selectedFile.mimeType}</span>
              <span>{formatFileSize(selectedFile.size)}</span>
            </div>
          </div>
        </div>
      )
    }
    
    // Other binary files
    return (
      <div className="editor-preview">
        <div className="editor-tabs">
          <div className="editor-tab active">
            <span className="tab-icon">{getFileIcon(selectedFile.path, selectedFile.mimeType)}</span>
            <span className="tab-name">{selectedFile.path}</span>
          </div>
        </div>
        <div className="preview-container binary-preview">
          <span className="binary-icon">{getFileIcon(selectedFile.path, selectedFile.mimeType)}</span>
          <h3>{selectedFile.path}</h3>
          <p>Binary file • {formatFileSize(selectedFile.size)}</p>
          <p className="binary-hint">Binary files cannot be edited in the browser.</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="editor">
      <div className="editor-tabs">
        {openFiles.map(file => (
          <div 
            key={file.id}
            className={`editor-tab ${file.id === selectedFile.id ? 'active' : ''}`}
            onClick={() => selectFile(file.id)}
          >
            <span className="tab-icon">{getFileIcon(file.path, file.mimeType)}</span>
            <span className="tab-name">{file.path}</span>
            {file.isDirty && <span className="tab-dirty">•</span>}
          </div>
        ))}
      </div>
      
      <div className="editor-content">
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={selectedFile.content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          spellCheck={false}
        />
      </div>
      
      <div className="editor-status">
        <span>{selectedFile.mimeType}</span>
        <span>{formatFileSize(selectedFile.size)}</span>
        <span>Lines: {selectedFile.content.split('\n').length}</span>
      </div>
    </div>
  )
}

