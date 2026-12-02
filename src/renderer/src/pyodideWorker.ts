import { loadPyodide, type PyodideInterface} from 'pyodide'

let pyodide: PyodideInterface | null = null;

self.onmessage = async (event: MessageEvent) => {
    const msg = event.data

    if (msg.type == 'init') {
        try {
            pyodide = await loadPyodide({ indexURL: msg.indexURL })
            self.postMessage({ type: 'ready' })
        } catch (e) {
            self.postMessage({ type: 'init-error', message: String(e) })
        }
        return
    }

    if (msg.type === 'run' && pyodide) {
        let output = ''
        pyodide.setStdout({ batched: (text) => (output += text + '\n') })
        pyodide.setStderr({ batched: (text) => (output += text + '\n') })
        try {
            await pyodide.runPythonAsync(msg.code)
            self.postMessage({ type: 'result', id: msg.id, output, error: false })
        } catch(e) {
            self.postMessage({ type: 'result', id: msg.id, output: String(e), error: true})
        }
    }
}