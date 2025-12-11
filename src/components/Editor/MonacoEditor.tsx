import { useRef, useCallback } from 'react'
import Editor, { OnMount, OnChange } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { ProjectFile } from '../../types/files'
import { getMonacoLanguage } from '../../utils/editorUtils'

interface MonacoEditorProps {
  file: ProjectFile
  onChange: (content: string) => void
}

export function MonacoEditor({ file, onChange }: MonacoEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  
  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor
    
    // Configure editor settings
    editor.updateOptions({
      fontSize: 14,
      fontFamily: "'Space Mono', 'Fira Code', 'Consolas', monospace",
      fontLigatures: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      tabSize: 2,
      insertSpaces: true,
      automaticLayout: true,
      lineNumbers: 'on',
      renderLineHighlight: 'line',
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      smoothScrolling: true,
      padding: { top: 16, bottom: 16 },
      bracketPairColorization: { enabled: true },
    })
    
    // Define custom theme
    monaco.editor.defineTheme('swarm-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6a737d', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'ff7b72' },
        { token: 'string', foreground: 'a5d6ff' },
        { token: 'number', foreground: '79c0ff' },
        { token: 'type', foreground: 'ffa657' },
        { token: 'function', foreground: 'd2a8ff' },
        { token: 'variable', foreground: 'ffa657' },
        { token: 'tag', foreground: '7ee787' },
        { token: 'attribute.name', foreground: '79c0ff' },
        { token: 'attribute.value', foreground: 'a5d6ff' },
      ],
      colors: {
        'editor.background': '#0a0a0f',
        'editor.foreground': '#f5f5f7',
        'editor.lineHighlightBackground': '#1a1a2515',
        'editor.selectionBackground': '#ff6b0040',
        'editor.inactiveSelectionBackground': '#ff6b0020',
        'editorCursor.foreground': '#ff6b00',
        'editorLineNumber.foreground': '#4a4a55',
        'editorLineNumber.activeForeground': '#888890',
        'editor.selectionHighlightBackground': '#ff6b0025',
        'editorBracketMatch.background': '#ff6b0030',
        'editorBracketMatch.border': '#ff6b00',
        'editorIndentGuide.background1': '#2a2a35',
        'editorIndentGuide.activeBackground1': '#4a4a55',
        'scrollbarSlider.background': '#3a3a4580',
        'scrollbarSlider.hoverBackground': '#4a4a55a0',
        'scrollbarSlider.activeBackground': '#5a5a65',
      },
    })
    
    monaco.editor.setTheme('swarm-dark')
    
    // Focus editor
    editor.focus()
  }
  
  const handleChange: OnChange = useCallback((value) => {
    if (value !== undefined) {
      onChange(value)
    }
  }, [onChange])
  
  const language = getMonacoLanguage(file.path, file.mimeType)
  
  return (
    <Editor
      height="100%"
      language={language}
      value={file.content}
      onChange={handleChange}
      onMount={handleEditorMount}
      theme="vs-dark"
      loading={
        <div className="editor-loading">
          <span>Loading editor...</span>
        </div>
      }
      options={{
        readOnly: file.isBinary,
      }}
    />
  )
}

