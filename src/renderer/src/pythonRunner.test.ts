import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { loadPyodide, type PyodideInterface } from 'pyodide'
import { runWithPyodide } from './pythonRunner'

let pyodide: PyodideInterface

beforeAll(async () => {
  pyodide = await loadPyodide()
}, 60_000)

describe('running Python', () => {
  it('returns printed output', async () => {
    const result = await runWithPyodide(pyodide, 'print("hello")')
    expect(result).toEqual({ output: 'hello\n', error: false })
  })

  it('runs a multi-line program with a function and conditionals', async () => {
    const code = [
      'def average(scores):',
      '    return sum(scores) / len(scores)',
      'avg = average([88, 92, 79, 95])',
      'print("Average:", avg)',
      'print("Grade: B" if avg < 90 else "Grade: A")'
    ].join('\n')
    const result = await runWithPyodide(pyodide, code)
    expect(result).toEqual({ output: 'Average: 88.5\nGrade: B\n', error: false })
  })

  it('supports the standard library', async () => {
    const result = await runWithPyodide(pyodide, 'import math\nprint(math.sqrt(16))')
    expect(result).toEqual({ output: '4.0\n', error: false })
  })

  it('reports a Python error instead of throwing', async () => {
    const result = await runWithPyodide(pyodide, 'print(totl)')
    expect(result.error).toBe(true)
    expect(result.output).toContain('NameError')
  })

  it('keeps working after an error', async () => {
    await runWithPyodide(pyodide, '1/0')
    const result = await runWithPyodide(pyodide, 'print("still fine")')
    expect(result).toEqual({ output: 'still fine\n', error: false })
  })
})

describe('offline bundle', () => {
  it('copies the Pyodide runtime into the renderer', () => {
    const dir = join(process.cwd(), 'src/renderer/public/pyodide')
    expect(existsSync(join(dir, 'pyodide-lock.json'))).toBe(true)
    expect(readdirSync(dir).some((f) => f.endsWith('.wasm'))).toBe(true)
  })
})