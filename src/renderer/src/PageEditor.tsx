import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react'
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
    extensions: [StarterKit, CodeCellWithView],
    content: '<p></p>',
    editorProps: {
      attributes: { class: 'page-editor', 'aria-label': 'Note page' }
    }
  })

  if (!editor) return <div />

  return (
    <div className="page-shell">
      <div className="page-toolbar">
        <button type="button" onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}>Undo</button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}>Redo</button>
        <button type="button" onClick={() => editor.chain().focus().insertCodeCell().run()}>
          Insert code cell
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}