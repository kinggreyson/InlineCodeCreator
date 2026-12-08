import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import CodeCell from './components/CodeCell'

export default function CodeCellView({
  node,
  updateAttributes,
  editor,
  getPos
}: NodeViewProps): React.JSX.Element {
  function handleDelete(): void {
    const pos = getPos()
    if (typeof pos === 'number') editor.commands.deleteCodeCellAt(pos)
  }

  return (
    <NodeViewWrapper className="code-cell-block" contentEditable={false}>
      <div className="code-cell-toolbar">
        <button type="button" onClick={handleDelete}>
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