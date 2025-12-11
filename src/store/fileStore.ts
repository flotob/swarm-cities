import { create } from 'zustand'
import { ProjectFile, FileTreeNode, CreateFileOptions } from '../types/files'
import {
  getMimeType,
  isBinaryFile,
  generateId,
  normalizePath,
  getFileName,
  fileToBase64,
  fileToText,
  getDefaultContent,
  isValidPath,
} from '../utils/fileUtils'

interface FileStore {
  // State
  files: Map<string, ProjectFile>
  selectedFileId: string | null
  openFileIds: string[]  // Ordered list of open file IDs (tabs)
  expandedFolders: Set<string>
  
  // Actions
  createFile: (options: CreateFileOptions) => ProjectFile | null
  uploadFile: (file: File, targetPath?: string) => Promise<ProjectFile | null>
  updateFileContent: (id: string, content: string) => void
  deleteFile: (id: string) => void
  renameFile: (id: string, newPath: string) => boolean
  selectFile: (id: string | null) => void
  openFile: (id: string) => void
  closeFile: (id: string) => void
  toggleFolder: (path: string) => void
  
  // Getters
  getFile: (id: string) => ProjectFile | undefined
  getFileByPath: (path: string) => ProjectFile | undefined
  getFileTree: () => FileTreeNode[]
  getAllFiles: () => ProjectFile[]
  getSelectedFile: () => ProjectFile | undefined
  getOpenFiles: () => ProjectFile[]
  hasUnsavedChanges: () => boolean
  
  // Bulk operations
  clearAllFiles: () => void
  loadStarterTemplate: () => void
  markAllSaved: () => void
}

export const useFileStore = create<FileStore>((set, get) => ({
  files: new Map(),
  selectedFileId: null,
  openFileIds: [],
  expandedFolders: new Set(),
  
  createFile: (options: CreateFileOptions) => {
    const path = normalizePath(options.path)
    
    if (!isValidPath(path)) {
      console.error('Invalid file path:', path)
      return null
    }
    
    // Check if file already exists
    const existing = get().getFileByPath(path)
    if (existing) {
      console.error('File already exists:', path)
      return null
    }
    
    const mimeType = options.mimeType || getMimeType(path)
    const content = options.content ?? getDefaultContent(path)
    
    const file: ProjectFile = {
      id: generateId(),
      path,
      content,
      mimeType,
      isBinary: isBinaryFile(mimeType),
      size: new Blob([content]).size,
      lastModified: Date.now(),
      isDirty: true,
    }
    
    set(state => {
      const newFiles = new Map(state.files)
      newFiles.set(file.id, file)
      return { files: newFiles, selectedFileId: file.id }
    })
    
    return file
  },
  
  uploadFile: async (file: File, targetPath?: string) => {
    const filename = file.name
    const path = normalizePath(targetPath ? `${targetPath}/${filename}` : filename)
    
    if (!isValidPath(path)) {
      console.error('Invalid file path:', path)
      return null
    }
    
    const mimeType = file.type || getMimeType(filename)
    const binary = isBinaryFile(mimeType)
    
    let content: string
    if (binary) {
      content = await fileToBase64(file)
    } else {
      content = await fileToText(file)
    }
    
    const projectFile: ProjectFile = {
      id: generateId(),
      path,
      content,
      mimeType,
      isBinary: binary,
      size: file.size,
      lastModified: Date.now(),
      isDirty: true,
    }
    
    set(state => {
      const newFiles = new Map(state.files)
      // Remove existing file with same path if any
      for (const [id, f] of newFiles) {
        if (f.path === path) {
          newFiles.delete(id)
          break
        }
      }
      newFiles.set(projectFile.id, projectFile)
      return { files: newFiles, selectedFileId: projectFile.id }
    })
    
    return projectFile
  },
  
  updateFileContent: (id: string, content: string) => {
    set(state => {
      const file = state.files.get(id)
      if (!file) return state
      
      const newFiles = new Map(state.files)
      newFiles.set(id, {
        ...file,
        content,
        size: new Blob([content]).size,
        lastModified: Date.now(),
        isDirty: true,
      })
      return { files: newFiles }
    })
  },
  
  deleteFile: (id: string) => {
    set(state => {
      const newFiles = new Map(state.files)
      newFiles.delete(id)
      
      // Remove from open files
      const newOpenIds = state.openFileIds.filter(fid => fid !== id)
      
      // Select another file if we're deleting the selected one
      let newSelectedId = state.selectedFileId
      if (state.selectedFileId === id) {
        const closingIndex = state.openFileIds.indexOf(id)
        if (newOpenIds.length > 0) {
          const newIndex = Math.min(closingIndex, newOpenIds.length - 1)
          newSelectedId = newOpenIds[newIndex]
        } else {
          newSelectedId = null
        }
      }
      
      return { files: newFiles, selectedFileId: newSelectedId, openFileIds: newOpenIds }
    })
  },
  
  renameFile: (id: string, newPath: string) => {
    const path = normalizePath(newPath)
    
    if (!isValidPath(path)) {
      console.error('Invalid file path:', path)
      return false
    }
    
    const existing = get().getFileByPath(path)
    if (existing && existing.id !== id) {
      console.error('File already exists:', path)
      return false
    }
    
    set(state => {
      const file = state.files.get(id)
      if (!file) return state
      
      const newFiles = new Map(state.files)
      newFiles.set(id, {
        ...file,
        path,
        mimeType: getMimeType(path),
        lastModified: Date.now(),
        isDirty: true,
      })
      return { files: newFiles }
    })
    
    return true
  },
  
  selectFile: (id: string | null) => {
    if (id) {
      // Also open the file if not already open
      set(state => {
        const newOpenIds = state.openFileIds.includes(id) 
          ? state.openFileIds 
          : [...state.openFileIds, id]
        return { selectedFileId: id, openFileIds: newOpenIds }
      })
    } else {
      set({ selectedFileId: id })
    }
  },
  
  openFile: (id: string) => {
    set(state => {
      if (state.openFileIds.includes(id)) {
        return { selectedFileId: id }
      }
      return { 
        openFileIds: [...state.openFileIds, id],
        selectedFileId: id,
      }
    })
  },
  
  closeFile: (id: string) => {
    set(state => {
      const newOpenIds = state.openFileIds.filter(fid => fid !== id)
      let newSelectedId = state.selectedFileId
      
      // If we're closing the selected file, select another open file
      if (state.selectedFileId === id) {
        const closingIndex = state.openFileIds.indexOf(id)
        if (newOpenIds.length > 0) {
          // Select the file before or after the closed one
          const newIndex = Math.min(closingIndex, newOpenIds.length - 1)
          newSelectedId = newOpenIds[newIndex]
        } else {
          newSelectedId = null
        }
      }
      
      return { openFileIds: newOpenIds, selectedFileId: newSelectedId }
    })
  },
  
  toggleFolder: (path: string) => {
    set(state => {
      const newExpanded = new Set(state.expandedFolders)
      if (newExpanded.has(path)) {
        newExpanded.delete(path)
      } else {
        newExpanded.add(path)
      }
      return { expandedFolders: newExpanded }
    })
  },
  
  getFile: (id: string) => {
    return get().files.get(id)
  },
  
  getFileByPath: (path: string) => {
    const normalized = normalizePath(path)
    for (const file of get().files.values()) {
      if (file.path === normalized) return file
    }
    return undefined
  },
  
  getFileTree: () => {
    const files = Array.from(get().files.values())
    const root: FileTreeNode[] = []
    const folders: Map<string, FileTreeNode> = new Map()
    
    // Sort files by path for consistent ordering
    files.sort((a, b) => a.path.localeCompare(b.path))
    
    for (const file of files) {
      const parts = file.path.split('/')
      const fileName = parts.pop()!
      
      let currentLevel = root
      let currentPath = ''
      
      // Create folder nodes as needed
      for (const part of parts) {
        currentPath = currentPath ? `${currentPath}/${part}` : part
        
        let folder = folders.get(currentPath)
        if (!folder) {
          folder = {
            name: part,
            path: currentPath,
            isDirectory: true,
            children: [],
          }
          folders.set(currentPath, folder)
          currentLevel.push(folder)
        }
        currentLevel = folder.children!
      }
      
      // Add file node
      currentLevel.push({
        name: fileName,
        path: file.path,
        isDirectory: false,
        file,
      })
    }
    
    // Sort each level: folders first, then files, alphabetically
    const sortNodes = (nodes: FileTreeNode[]) => {
      nodes.sort((a, b) => {
        if (a.isDirectory !== b.isDirectory) {
          return a.isDirectory ? -1 : 1
        }
        return a.name.localeCompare(b.name)
      })
      for (const node of nodes) {
        if (node.children) sortNodes(node.children)
      }
    }
    sortNodes(root)
    
    return root
  },
  
  getAllFiles: () => {
    return Array.from(get().files.values())
  },
  
  getSelectedFile: () => {
    const id = get().selectedFileId
    return id ? get().files.get(id) : undefined
  },
  
  getOpenFiles: () => {
    const { openFileIds, files } = get()
    return openFileIds
      .map(id => files.get(id))
      .filter((f): f is ProjectFile => f !== undefined)
  },
  
  hasUnsavedChanges: () => {
    for (const file of get().files.values()) {
      if (file.isDirty) return true
    }
    return false
  },
  
  clearAllFiles: () => {
    set({ files: new Map(), selectedFileId: null, openFileIds: [], expandedFolders: new Set() })
  },
  
  loadStarterTemplate: () => {
    get().clearAllFiles()
    
    // Create index.html
    get().createFile({
      path: 'index.html',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Swarm Site</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>🐝 Welcome to My Site</h1>
    <nav>
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
    </nav>
  </header>
  
  <main>
    <p>This site is hosted on the <strong>Swarm network</strong> — 
    a decentralized storage system with no central servers!</p>
    
    <p>Edit these files to make it your own.</p>
  </main>
  
  <footer>
    <p>Built with Swarm Cities</p>
  </footer>
  
  <script src="script.js"></script>
</body>
</html>`,
    })
    
    // Create styles.css
    get().createFile({
      path: 'styles.css',
      content: `/* Swarm Site Styles */

:root {
  --primary: #ff6b00;
  --bg: #0a0a0f;
  --text: #f5f5f7;
  --muted: #888;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  padding: 2rem;
  border-bottom: 1px solid #222;
}

header h1 {
  margin-bottom: 1rem;
}

nav a {
  color: var(--primary);
  text-decoration: none;
  margin-right: 1rem;
}

nav a:hover {
  text-decoration: underline;
}

main {
  flex: 1;
  padding: 2rem;
  max-width: 800px;
}

main p {
  margin-bottom: 1rem;
}

footer {
  padding: 2rem;
  border-top: 1px solid #222;
  color: var(--muted);
  font-size: 0.875rem;
}`,
    })
    
    // Create script.js
    get().createFile({
      path: 'script.js',
      content: `// Swarm Site JavaScript

console.log('🐝 Site loaded from the Swarm network!')

// Add any interactivity here
document.addEventListener('DOMContentLoaded', () => {
  // Example: Add current year to footer
  const footer = document.querySelector('footer p')
  if (footer) {
    footer.textContent += ' • ' + new Date().getFullYear()
  }
})`,
    })
    
    // Create about.html
    get().createFile({
      path: 'about.html',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>About - My Swarm Site</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>🐝 About Me</h1>
    <nav>
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
    </nav>
  </header>
  
  <main>
    <p>This is my personal corner of the decentralized web.</p>
    <p>Feel free to explore!</p>
  </main>
  
  <footer>
    <p>Built with Swarm Cities</p>
  </footer>
</body>
</html>`,
    })
    
    // Select index.html by default
    const indexFile = get().getFileByPath('index.html')
    if (indexFile) {
      get().selectFile(indexFile.id)
    }
  },
  
  markAllSaved: () => {
    set(state => {
      const newFiles = new Map(state.files)
      for (const [id, file] of newFiles) {
        if (file.isDirty) {
          newFiles.set(id, { ...file, isDirty: false })
        }
      }
      return { files: newFiles }
    })
  },
}))

