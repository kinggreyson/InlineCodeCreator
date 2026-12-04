import { loadPyodide, type PyodideInterface} from 'pyodide'
import { runWithPyodide } from './pythonRunner'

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
        const result = await runWithPyodide(pyodide, msg.code)
        self.postMessage({ type: 'result', id: msg.id, ...result })
    }
}