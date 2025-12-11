import { FileManager } from '../FileManager'
import { Editor } from '../Editor'
import './Workspace.css'

export function Workspace() {
  return (
    <div className="workspace">
      <FileManager />
      <div className="workspace-editor">
        <Editor />
      </div>
    </div>
  )
}

