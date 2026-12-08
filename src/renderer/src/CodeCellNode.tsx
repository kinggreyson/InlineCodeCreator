import { Node, mergeAttributes } from '@tiptap/core'
import { Plugin, PluginKey, NodeSelection } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    codeCellNode: {
      insertCodeCell: () => ReturnType
      deleteCodeCellAt: (pos: number) => ReturnType
    }
  }
}

function countCells(doc: PMNode, name: string): number {
  let count = 0
  doc.descendants((node) => {
    if (node.type.name === name) count++
  })
  return count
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
          if (state.selection instanceof NodeSelection) {
            return commands.insertContentAt(state.selection.to, cell)
          }
          return commands.insertContent(cell)
        },

      // The only sanctioned way to remove a cell. Used by the Delete cell button.
      deleteCodeCellAt:
        (pos: number) =>
        ({ tr, dispatch }) => {
          const node = tr.doc.nodeAt(pos)
          if (!node || node.type.name !== this.name) return false
          if (dispatch) {
            tr.setMeta('allowCodeCellDelete', true)
            tr.delete(pos, pos + node.nodeSize)
          }
          return true
        }
    }
  },

  addProseMirrorPlugins() {
    const name = this.name
    return [
      new Plugin({
        key: new PluginKey('protectCodeCells'),
        filterTransaction(tr, state) {
          if (!tr.docChanged) return true
          if (tr.getMeta('allowCodeCellDelete')) return true
          if (tr.getMeta('history$')) return true // undo/redo
          return countCells(tr.doc, name) >= countCells(state.doc, name)
        }
      })
    ]
  },
})