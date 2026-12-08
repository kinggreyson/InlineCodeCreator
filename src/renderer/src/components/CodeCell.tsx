import { useState, useId } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { runPython } from '../pyodide'

const extensions = [python(), indentUnit.of('    '), keymap.of([indentWithTab])]

type CodeCellProps = {
  code: string
  subject: string
  onCodeChange: (code: string) => void
  onSubjectChange: (subject: string) => void
}

export default function CodeCell({
  code,
  subject,
  onCodeChange,
  onSubjectChange
}: CodeCellProps): React.JSX.Element {
  const [collapsed, setCollapsed] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [isError, setIsError] = useState(false)
  const [running, setRunning] = useState(false)
  const bodyId = useId()
  const lineCount = code.split('\n').length

  async function handleRun(): Promise<void> {
    setRunning(true)
    const result = await runPython(code)
    setOutput(result.output)
    setIsError(result.error)
    setRunning(false)
  }

  return (
    <div className={collapsed ? 'code-cell collapsed' : 'code-cell'}>
      <div className="cell-header">
        <button
          className="cell-toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-expanded={!collapsed}
          aria-controls={bodyId}
          aria-label={collapsed ? 'Expand code cell' : 'Collapse code cell'}
        >
          {collapsed ? '▸' : '▾'}
        </button>
        <input
          className="cell-subject"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Add a subject line…"
          aria-label="Subject line"
        />
        {collapsed && (
          <span className="cell-meta">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        )}
      </div>

      <div id={bodyId} className="cell-body" hidden={collapsed}>
        <CodeMirror
          value={code}
          onChange={(value) => onCodeChange(value)}
          extensions={extensions}
          theme="dark"
          minHeight="120px"
          maxHeight="60vh"
          basicSetup={{ foldGutter: false }}
        />
        <button onClick={handleRun} disabled={running}>
          {running ? 'Running…' : 'Run'}
        </button>
        {output !== null && (
          <pre className={isError ? 'output error' : 'output'}>{output || '(no output)'}</pre>
        )}
      </div>
    </div>
  )
}