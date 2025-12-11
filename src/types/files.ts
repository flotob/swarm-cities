/**
 * File types and interfaces for the Swarm Cities file system
 */

export interface ProjectFile {
  /** Unique identifier */
  id: string
  /** File path including name, e.g., "index.html" or "css/styles.css" */
  path: string
  /** File content as string (for text files) or base64 (for binary) */
  content: string
  /** MIME type */
  mimeType: string
  /** Whether the file is binary (images, etc.) */
  isBinary: boolean
  /** File size in bytes */
  size: number
  /** Last modified timestamp */
  lastModified: number
  /** Whether the file has unsaved changes */
  isDirty: boolean
}

export interface FileTreeNode {
  name: string
  path: string
  isDirectory: boolean
  children?: FileTreeNode[]
  file?: ProjectFile
}

export type FileType = 
  | 'html'
  | 'css'
  | 'javascript'
  | 'json'
  | 'markdown'
  | 'image'
  | 'font'
  | 'other'

export interface CreateFileOptions {
  path: string
  content?: string
  mimeType?: string
}

export interface UploadFileOptions {
  file: File
  targetPath?: string // Optional path prefix
}

