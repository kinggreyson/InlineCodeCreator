import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import CodeCell from './components/CodeCell'

export default function CodeCellView({
  node,
  updateAttributes,
  deleteNode
}: NodeViewProps): React.JSX.Element {
  return (
    <NodeViewWrapper className="code-cell-block" contentEditable={false}>
      <div className="code-cell-toolbar">
        <button type="button" onClick={() => deleteNode()}>
          Delete cell
        </button>
      </div>
      <CodeCell
        code={node.attrs.code}
        subject={node.attrs.subject}
        onCodeChange={(code) => updateAttributes({ code })}
        onSubjectChange={(subject) => updateAttributes({ subject })}
      />
    </NodeViewWrapper>
  )
}