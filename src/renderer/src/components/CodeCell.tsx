import { useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { runPython } from '../pyodide'

const extensions = [python(), indentUnit.of('    '), keymap.of([indentWithTab])]

export default function CodeCell(): React.JSX.Element {
  const [code, setCode] = useState('print("hello world")')
  const [output, setOutput] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const [running, setRunning] = useState(false)

  async function handleRun(): Promise<void> {
    setRunning(true)
    const result = await runPython(code)
    setOutput(result.output)
    setIsError(result.error)
    setRunning(false)
  }

  return (
    <div className="code-cell">
      <CodeMirror
        value={code}
        onChange={(value) => setCode(value)}
        extensions={extensions}
        theme="dark"
        minHeight='120px'
        maxHeight='60vh'
        basicSetup={{ foldGutter: false}}
      />
      <button onClick={handleRun} disabled={running}>
        {running ? 'Running...' : 'Run'}
      </button>
      {output !== null && (
        <pre className={isError ? 'output error' : 'output'}>{output || '(no output)'}</pre>
      )}
    </div>
  )
}
