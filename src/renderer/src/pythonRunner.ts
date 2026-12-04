import type { PyodideInterface } from 'pyodide'

export type RunResult = { output: string; error: boolean }

export async function runWithPyodide(pyodide: PyodideInterface, code: string): Promise<RunResult> {
  let output = ''
  pyodide.setStdout({ batched: (text) => (output += text + '\n') })
  pyodide.setStderr({ batched: (text) => (output += text + '\n') })
  try {
    await pyodide.runPythonAsync(code)
    return { output, error: false }
  } catch (e) {
    return { output: String(e), error: true }
  }
}