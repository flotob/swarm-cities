import { useCallback } from 'react'
import { useFileStore } from '../../store/fileStore'
import { MonacoEditor } from './MonacoEditor'
import { getFileIcon, formatFileSize } from '../../utils/fileUtils'
import { getMonacoLanguage, getLanguageDisplayName } from '../../utils/editorUtils'
import './Editor.css'

export function Editor() {
  const { 
    getSelectedFile, 
    getOpenFiles,
    updateFileContent, 
    getAllFiles, 
    selectFile,
    closeFile,
  } = useFileStore()
  
  const selectedFile = getSelectedFile()
  const openFiles = getOpenFiles()
  const allFiles = getAllFiles()
  
  const handleContentChange = useCallback((content: string) => {
    if (selectedFile) {
      updateFileContent(selectedFile.id, content)
    }
  }, [selectedFile, updateFileContent])
  
  const handleCloseTab = (e: React.MouseEvent, fileId: string) => {
    e.stopPropagation()
    closeFile(fileId)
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
            {openFiles.map(file => (
              <div 
                key={file.id}
                className={`editor-tab ${file.id === selectedFile.id ? 'active' : ''}`}
                onClick={() => selectFile(file.id)}
              >
                <span className="tab-icon">{getFileIcon(file.path, file.mimeType)}</span>
                <span className="tab-name">{file.path.split('/').pop()}</span>
                {file.isDirty && <span className="tab-dirty">•</span>}
                <button 
                  className="tab-close" 
                  onClick={(e) => handleCloseTab(e, file.id)}
                  title="Close"
                >
                  ×
                </button>
              </div>
            ))}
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
          {openFiles.map(file => (
            <div 
              key={file.id}
              className={`editor-tab ${file.id === selectedFile.id ? 'active' : ''}`}
              onClick={() => selectFile(file.id)}
            >
              <span className="tab-icon">{getFileIcon(file.path, file.mimeType)}</span>
              <span className="tab-name">{file.path.split('/').pop()}</span>
              {file.isDirty && <span className="tab-dirty">•</span>}
              <button 
                className="tab-close" 
                onClick={(e) => handleCloseTab(e, file.id)}
                title="Close"
              >
                ×
              </button>
            </div>
          ))}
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
  
  const language = getMonacoLanguage(selectedFile.path, selectedFile.mimeType)
  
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
            <span className="tab-name">{file.path.split('/').pop()}</span>
            {file.isDirty && <span className="tab-dirty">•</span>}
            <button 
              className="tab-close" 
              onClick={(e) => handleCloseTab(e, file.id)}
              title="Close"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      
      <div className="editor-content">
        <MonacoEditor
          key={selectedFile.id}
          file={selectedFile}
          onChange={handleContentChange}
        />
      </div>
      
      <div className="editor-status">
        <span className="status-language">{getLanguageDisplayName(language)}</span>
        <span>{formatFileSize(selectedFile.size)}</span>
        <span>Ln {selectedFile.content.split('\n').length}</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}
