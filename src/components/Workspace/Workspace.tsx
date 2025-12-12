import { FileManager } from '../FileManager'
import { Editor } from '../Editor'
import { Toolbar } from '../Toolbar'
import './Workspace.css'

export function Workspace() {
  return (
    <div className="workspace">
      <FileManager />
      <div className="workspace-main">
        <Toolbar />
        <div className="workspace-editor">
          <Editor />
        </div>
      </div>
    </div>
  )
}
