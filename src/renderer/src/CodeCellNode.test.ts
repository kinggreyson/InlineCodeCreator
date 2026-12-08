// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { CodeCellNode } from './CodeCellNode'

function makeEditor(): Editor {
  return new Editor({
    extensions: [StarterKit, CodeCellNode],
    content: '<p>Before</p><p></p><p>After</p>'
  })
}

function paragraphTexts(editor: Editor): string[] {
  const out: string[] = []
  editor.state.doc.forEach((n) => {
    if (n.type.name === 'paragraph' && n.textContent) out.push(n.textContent)
  })
  return out
}

describe('code cell node', () => {
  it('inserts a cell at the cursor', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(9) // inside the empty paragraph
    editor.commands.insertCodeCell()
    const types: string[] = []
    editor.state.doc.forEach((n) => types.push(n.type.name))
    expect(types).toContain('codeCell')
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

  it('deletes the cell without changing the prose around it', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(9)
    editor.commands.insertCodeCell()
    let pos = -1
    let size = 0
    editor.state.doc.descendants((n, p) => {
      if (n.type.name === 'codeCell') {
        pos = p
        size = n.nodeSize
      }
    })
    editor.commands.deleteRange({ from: pos, to: pos + size })
    const types: string[] = []
    editor.state.doc.forEach((n) => types.push(n.type.name))
    expect(types).not.toContain('codeCell')
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

    it('inserts a second cell without replacing the first', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(9)
    editor.commands.insertCodeCell()
    editor.commands.insertCodeCell()
    const types: string[] = []
    editor.state.doc.forEach((n) => types.push(n.type.name))
    expect(types.filter((t) => t === 'codeCell')).toHaveLength(2)
  })

  it('inserts a new cell after a selected cell instead of replacing it', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(9)
    editor.commands.insertCodeCell()
    let pos = -1
    editor.state.doc.descendants((n, p) => {
      if (n.type.name === 'codeCell') pos = p
    })
    editor.commands.setNodeSelection(pos)
    editor.commands.insertCodeCell()
    const types: string[] = []
    editor.state.doc.forEach((n) => types.push(n.type.name))
    expect(types.filter((t) => t === 'codeCell')).toHaveLength(2)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })
})