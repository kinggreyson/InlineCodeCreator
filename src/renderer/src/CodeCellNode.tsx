import { Node, mergeAttributes } from '@tiptap/core'
import { NodeSelection } from '@tiptap/pm/state'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    codeCellNode: {
      insertCodeCell: () => ReturnType
    }
  }
}

export const CodeCellNode = Node.create({
  name: 'codeCell',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      id: { default: null, rendered: false },
      code: { default: '', rendered: false },
      subject: { default: '', rendered: false }
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="code-cell"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'code-cell' })]
  },

  addCommands() {
    return {
      insertCodeCell:
        () =>
        ({ state, commands }) => {
          const cell = {
            type: this.name,
            attrs: { id: crypto.randomUUID(), code: '', subject: '' }
          }
          const { selection } = state
          if (selection instanceof NodeSelection) {
            return commands.insertContentAt(selection.to, cell)
          }
          return commands.insertContent(cell)
        }
    }
  },
})