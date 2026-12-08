import { useEditor, useEditorState, EditorContent, ReactNodeViewRenderer } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { CodeCellNode } from './CodeCellNode'
import CodeCellView from './CodeCellView'

const CodeCellWithView = CodeCellNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeCellView)
  }
})

export default function PageEditor(): React.JSX.Element {
  const editor = useEditor({
    extensions: [StarterKit.configure({ codeBlock: false }), CodeCellWithView],
    content: '<p></p>',
    editorProps: {
      attributes: { class: 'page-editor', 'aria-label': 'Note page' }
    }
  })

  const { canUndo, canRedo } = useEditorState({
    editor,
    selector: (ctx) => ({
      canUndo: ctx.editor?.can().undo() ?? false,
      canRedo: ctx.editor?.can().redo() ?? false
    })
  })

  if (!editor) return <div />

  return (
    <div className="page-shell">
      <div className="page-toolbar">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!canUndo}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!canRedo}
        >
          Redo
        </button>
        <button type="button" onClick={() => editor.chain().focus().insertCodeCell().run()}>
          Insert code cell
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}