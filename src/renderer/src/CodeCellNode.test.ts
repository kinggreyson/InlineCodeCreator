// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { CodeCellNode } from './CodeCellNode'

function makeEditor(content = '<p>Before</p><p></p><p>After</p>'): Editor {
  return new Editor({
    extensions: [StarterKit.configure({ codeBlock: false }), CodeCellNode],
    content
  })
}

function topLevelTypes(editor: Editor): string[] {
  const types: string[] = []
  editor.state.doc.forEach((n) => types.push(n.type.name))
  return types
}

function paragraphTexts(editor: Editor): string[] {
  const out: string[] = []
  editor.state.doc.forEach((n) => {
    if (n.type.name === 'paragraph' && n.textContent) out.push(n.textContent)
  })
  return out
}

function cellCount(editor: Editor): number {
  return topLevelTypes(editor).filter((t) => t === 'codeCell').length
}

function lastCellPos(editor: Editor): number {
  let pos = -1
  editor.state.doc.descendants((n, p) => {
    if (n.type.name === 'codeCell') pos = p
  })
  return pos
}

// Cursor inside the empty paragraph between "Before" and "After"
const EMPTY_PARAGRAPH_CURSOR = 9

describe('code cell: insert', () => {
  it('inserts a cell at the cursor without touching the prose', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    expect(cellCount(editor)).toBe(1)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

  it('gives the new cell an id and empty code and subject', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    const node = editor.state.doc.nodeAt(lastCellPos(editor))
    expect(node?.attrs.id).toBeTruthy()
    expect(node?.attrs.code).toBe('')
    expect(node?.attrs.subject).toBe('')
  })

  it('splits a paragraph when inserting mid-text', () => {
    const editor = makeEditor('<p>HelloWorld</p>')
    editor.commands.setTextSelection(6) // between "Hello" and "World"
    editor.commands.insertCodeCell()
    expect(topLevelTypes(editor)).toEqual(['paragraph', 'codeCell', 'paragraph'])
    expect(paragraphTexts(editor)).toEqual(['Hello', 'World'])
  })

  it('inserts a second cell without replacing the first', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    editor.commands.insertCodeCell()
    expect(cellCount(editor)).toBe(2)
  })

  it('inserts after a selected cell instead of replacing it', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    editor.commands.setNodeSelection(lastCellPos(editor))
    editor.commands.insertCodeCell()
    expect(cellCount(editor)).toBe(2)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })
})

describe('code cell: delete protection', () => {
  it('deleteCodeCellAt removes the cell and leaves the prose intact', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    editor.commands.deleteCodeCellAt(lastCellPos(editor))
    expect(cellCount(editor)).toBe(0)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

  it('deleteCodeCellAt refuses a position that is not a cell', () => {
    const editor = makeEditor()
    const result = editor.commands.deleteCodeCellAt(0) // start of "Before"
    expect(result).toBe(false)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

  it('blocks a generic range delete of a cell', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    const pos = lastCellPos(editor)
    editor.commands.deleteRange({ from: pos, to: pos + 1 })
    expect(cellCount(editor)).toBe(1)
    expect(paragraphTexts(editor)).toEqual(['Before', 'After'])
  })

  it('does not remove a cell when Backspace is pressed after it', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    editor.commands.setTextSelection(lastCellPos(editor) + 2) // start of "After"
    editor.commands.keyboardShortcut('Backspace')
    editor.commands.keyboardShortcut('Backspace')
    expect(cellCount(editor)).toBe(1)
  })

  it('still lets undo remove a just-inserted cell', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    expect(cellCount(editor)).toBe(1)
    editor.commands.undo()
    expect(cellCount(editor)).toBe(0)
  })
})

describe('code cell: content', () => {
  it('keeps code and subject in the document and survives a JSON round trip', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection(EMPTY_PARAGRAPH_CURSOR)
    editor.commands.insertCodeCell()
    editor.commands.setNodeSelection(lastCellPos(editor))
    editor.commands.updateAttributes('codeCell', { code: 'print(1)', subject: 'Intro' })

    const reopened = makeEditor() // placeholder content, replaced below
    reopened.commands.setContent(editor.getJSON())

    const node = reopened.state.doc.nodeAt(lastCellPos(reopened))
    expect(node?.attrs.code).toBe('print(1)')
    expect(node?.attrs.subject).toBe('Intro')
    expect(paragraphTexts(reopened)).toEqual(['Before', 'After'])
  })
})