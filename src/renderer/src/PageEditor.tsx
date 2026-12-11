import { useEditor, useEditorState, EditorContent, ReactNodeViewRenderer } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { CodeCellNode } from './CodeCellNode'
import CodeCellView from './CodeCellView'
import ToolbarButton from './ToolbarButton'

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

  const { canUndo, canRedo, isBold, isItalic, isUnderline } = useEditorState({
    editor,
    selector: (ctx) => ({
      canUndo: ctx.editor?.can().undo() ?? false,
      canRedo: ctx.editor?.can().redo() ?? false,
      isBold: ctx.editor?.isActive('bold') ?? false,
      isItalic: ctx.editor?.isActive('italic') ?? false,
      isUnderline: ctx.editor?.isActive('underline') ?? false
    })
  })

  if (!editor) return <div />

  return (
    <div className="page-shell">
      <div className="page-toolbar" role="toolbar" aria-label="Formatting">
        <ToolbarButton
          label="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!canUndo}
        />
        <ToolbarButton
          label="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!canRedo}
        />
        <ToolbarButton
          label="Bold"
          title="Bold (Ctrl+B)"
          isActive={isBold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          title="Italic (Ctrl+I)"
          isActive={isItalic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton
          label="Underline"
          title="Underline (Ctrl+U)"
          isActive={isUnderline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <u>U</u>
        </ToolbarButton>
        <ToolbarButton
          label="Insert code cell"
          onClick={() => editor.chain().focus().insertCodeCell().run()}
        />
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}