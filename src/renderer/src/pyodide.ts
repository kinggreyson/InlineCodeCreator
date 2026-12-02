export type RunResult = { output: string; error: boolean }

const TIME_LIMIT_MS = 10_000
const indexURL = new URL('./pyodide', window.location.href).href

let worker: Worker | null = null
let ready: Promise<void> | null = null
let nextId = 0

function startWorker(): Promise<void> {
  const w = new Worker(new URL('./pyodideWorker.ts', import.meta.url), { type: 'module' })
  worker = w
  ready = new Promise<void>((resolve, reject) => {
    w.onmessage = (e) => {
      if (e.data.type === 'ready') resolve()
      else if (e.data.type === 'init-error') reject(new Error(e.data.message))
    }
    w.onerror = (e) => reject(new Error(e.message))
  })
  w.postMessage({ type: 'init', indexURL })
  return ready
}

async function runNow(code: string): Promise<RunResult> {
  try {
    if (!worker) startWorker()
    await ready
  } catch (e) {
    worker?.terminate()
    worker = null
    return { output: String(e), error: true}
  }

  const w = worker!
  const id = nextId++

  return new Promise<RunResult>((resolve) => {
    const timer = setTimeout(() => {
      w.terminate()
      worker=null
      startWorker().catch(() => {})
      resolve ({
        output: `Stopped: took longer than ${TIME_LIMIT_MS / 1000} seconds.`,
        error: true
      })
    }, TIME_LIMIT_MS)

    w.onmessage = (e) => {
      if (e.data.type === 'result' && e.data.id === id) {
        clearTimeout(timer)
        resolve({ output: e.data.output, error: e.data.error })
      }
    }
    w.postMessage({ type: 'run', id, code })
  })
}

//Queue the runs so two run click don't share a stdout.
let queue: Promise<unknown> = Promise.resolve()

export function runPython(code: string): Promise<RunResult> {
  const result = queue.then(() => runNow(code))
  queue = result
  return result
}
