/**
 * Get Monaco Editor language identifier from file path or MIME type
 */
export function getMonacoLanguage(filename: string, mimeType?: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  
  const languageMap: Record<string, string> = {
    // Web
    html: 'html',
    htm: 'html',
    css: 'css',
    scss: 'scss',
    sass: 'scss',
    less: 'less',
    
    // JavaScript/TypeScript
    js: 'javascript',
    mjs: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    
    // Data formats
    json: 'json',
    xml: 'xml',
    yaml: 'yaml',
    yml: 'yaml',
    
    // Markdown
    md: 'markdown',
    markdown: 'markdown',
    
    // Other
    txt: 'plaintext',
    svg: 'xml',
    
    // Config files
    gitignore: 'plaintext',
    env: 'plaintext',
  }
  
  // Check extension first
  if (languageMap[ext]) {
    return languageMap[ext]
  }
  
  // Fallback to MIME type
  if (mimeType) {
    if (mimeType.includes('javascript')) return 'javascript'
    if (mimeType.includes('typescript')) return 'typescript'
    if (mimeType.includes('html')) return 'html'
    if (mimeType.includes('css')) return 'css'
    if (mimeType.includes('json')) return 'json'
    if (mimeType.includes('xml')) return 'xml'
    if (mimeType.includes('markdown')) return 'markdown'
  }
  
  return 'plaintext'
}

/**
 * Get display name for a language
 */
export function getLanguageDisplayName(language: string): string {
  const names: Record<string, string> = {
    html: 'HTML',
    css: 'CSS',
    scss: 'SCSS',
    less: 'Less',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    json: 'JSON',
    xml: 'XML',
    yaml: 'YAML',
    markdown: 'Markdown',
    plaintext: 'Plain Text',
  }
  
  return names[language] || language.toUpperCase()
}

