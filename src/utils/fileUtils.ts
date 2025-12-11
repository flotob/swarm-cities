import { FileType } from '../types/files'

/**
 * Get MIME type from file extension
 */
export function getMimeType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  
  const mimeTypes: Record<string, string> = {
    // HTML
    html: 'text/html',
    htm: 'text/html',
    
    // CSS
    css: 'text/css',
    
    // JavaScript
    js: 'application/javascript',
    mjs: 'application/javascript',
    
    // JSON
    json: 'application/json',
    
    // Markdown
    md: 'text/markdown',
    markdown: 'text/markdown',
    
    // Images
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    ico: 'image/x-icon',
    
    // Fonts
    woff: 'font/woff',
    woff2: 'font/woff2',
    ttf: 'font/ttf',
    otf: 'font/otf',
    eot: 'application/vnd.ms-fontobject',
    
    // Other text
    txt: 'text/plain',
    xml: 'application/xml',
    
    // Other
    pdf: 'application/pdf',
    zip: 'application/zip',
  }
  
  return mimeTypes[ext] || 'application/octet-stream'
}

/**
 * Determine file type category from filename or MIME type
 */
export function getFileType(filename: string, mimeType?: string): FileType {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  const mime = mimeType || getMimeType(filename)
  
  if (['html', 'htm'].includes(ext)) return 'html'
  if (ext === 'css') return 'css'
  if (['js', 'mjs', 'jsx', 'ts', 'tsx'].includes(ext)) return 'javascript'
  if (ext === 'json') return 'json'
  if (['md', 'markdown'].includes(ext)) return 'markdown'
  if (mime.startsWith('image/')) return 'image'
  if (mime.startsWith('font/') || ext === 'eot') return 'font'
  
  return 'other'
}

/**
 * Check if a file is binary based on MIME type
 */
export function isBinaryFile(mimeType: string): boolean {
  const textTypes = [
    'text/',
    'application/javascript',
    'application/json',
    'application/xml',
    'image/svg+xml',
  ]
  
  return !textTypes.some(t => mimeType.startsWith(t))
}

/**
 * Get icon for file type
 */
export function getFileIcon(filename: string, mimeType?: string): string {
  const type = getFileType(filename, mimeType)
  
  const icons: Record<FileType, string> = {
    html: '📄',
    css: '🎨',
    javascript: '⚡',
    json: '📋',
    markdown: '📝',
    image: '🖼️',
    font: '🔤',
    other: '📎',
  }
  
  return icons[type]
}

/**
 * Get icon for a folder
 */
export function getFolderIcon(isOpen: boolean = false): string {
  return isOpen ? '📂' : '📁'
}

/**
 * Get the file name from a path
 */
export function getFileName(path: string): string {
  return path.split('/').pop() || path
}

/**
 * Get the directory path from a file path
 */
export function getDirectory(path: string): string {
  const parts = path.split('/')
  if (parts.length === 1) return ''
  return parts.slice(0, -1).join('/')
}

/**
 * Normalize a path (remove leading/trailing slashes, collapse double slashes)
 */
export function normalizePath(path: string): string {
  return path
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\/+/g, '/')
}

/**
 * Join path segments
 */
export function joinPath(...segments: string[]): string {
  return normalizePath(segments.filter(Boolean).join('/'))
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Convert File object to base64 string
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1] || result
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Convert File object to text string
 */
export async function fileToText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

/**
 * Get default content for a new file based on extension
 */
export function getDefaultContent(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  
  const templates: Record<string, string> = {
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Page</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <h1>Welcome to my site!</h1>
  <p>Built with Swarm Cities 🐝</p>
</body>
</html>`,
    css: `/* Styles for my Swarm site */

body {
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.6;
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  color: #ff6b00;
}`,
    js: `// JavaScript for my Swarm site

document.addEventListener('DOMContentLoaded', () => {
  console.log('Site loaded! 🐝')
})`,
    json: `{
  "name": "my-swarm-site",
  "version": "1.0.0"
}`,
    md: `# My Page

Welcome to my decentralized site!

Built with [Swarm Cities](https://swarm.ethereum.org).
`,
  }
  
  return templates[ext] || ''
}

/**
 * Validate a file path
 */
export function isValidPath(path: string): boolean {
  if (!path || path.trim() === '') return false
  if (path.includes('..')) return false
  if (/[<>:"|?*]/.test(path)) return false
  return true
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const size = bytes / Math.pow(1024, i)
  
  return `${size.toFixed(i > 0 ? 1 : 0)} ${units[i]}`
}

