// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { CodeCellNode } from './CodeCellNode'

function makeEditor(content = '<p>Hello world</p>'): Editor {
  return new Editor({
    extensions: [StarterKit.configure({ codeBlock: false }), CodeCellNode],
    content
  })
}

describe('bold formatting', () => {
  it('bolds the selected text', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection({ from: 1, to: 6 }) // "Hello"
    editor.commands.toggleBold()
    expect(editor.getHTML()).toBe('<p><strong>Hello</strong> world</p>')
    expect(editor.isActive('bold')).toBe(true)
  })

  it('removes bold when toggled again', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection({ from: 1, to: 6 })
    editor.commands.toggleBold()
    editor.commands.toggleBold()
    expect(editor.getHTML()).toBe('<p>Hello world</p>')
    expect(editor.isActive('bold')).toBe(false)
  })

  it('reports bold as active when the cursor is inside bold text', () => {
    const editor = makeEditor('<p><strong>Hello</strong> world</p>')
    editor.commands.setTextSelection(3)
    expect(editor.isActive('bold')).toBe(true)
    editor.commands.setTextSelection(9)
    expect(editor.isActive('bold')).toBe(false)
  })

  describe('italic formatting', () => {
  it('italicizes the selected text and toggles it off', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection({ from: 1, to: 6 })
    editor.commands.toggleItalic()
    expect(editor.getHTML()).toBe('<p><em>Hello</em> world</p>')
    expect(editor.isActive('italic')).toBe(true)
    editor.commands.toggleItalic()
    expect(editor.getHTML()).toBe('<p>Hello world</p>')
    expect(editor.isActive('italic')).toBe(false)
  })
})

describe('underline formatting', () => {
  it('underlines the selected text and toggles it off', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection({ from: 1, to: 6 })
    editor.commands.toggleUnderline()
    expect(editor.getHTML()).toBe('<p><u>Hello</u> world</p>')
    expect(editor.isActive('underline')).toBe(true)
    editor.commands.toggleUnderline()
    expect(editor.getHTML()).toBe('<p>Hello world</p>')
    expect(editor.isActive('underline')).toBe(false)
  })
})

describe('combined formatting', () => {
  it('tracks each format independently on the same text', () => {
    const editor = makeEditor()
    editor.commands.setTextSelection({ from: 1, to: 6 })
    editor.commands.toggleBold()
    editor.commands.toggleItalic()
    editor.commands.toggleUnderline()
    expect(editor.isActive('bold')).toBe(true)
    expect(editor.isActive('italic')).toBe(true)
    expect(editor.isActive('underline')).toBe(true)

    editor.commands.toggleItalic()
    expect(editor.isActive('bold')).toBe(true)
    expect(editor.isActive('italic')).toBe(false)
    expect(editor.isActive('underline')).toBe(true)
  })
})
})