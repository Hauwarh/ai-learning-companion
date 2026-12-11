/**
 * Python runtime for the Code screen.
 *
 * This file lives in public/ so the app build does not bundle Pyodide.
 * The worker imports the engine from the jsDelivr CDN the first time the
 * Code screen opens. The service worker precaches this small script only.
 *
 * Pyodide 0.27+ ships pyodide.asm.mjs as an ES module, so this worker
 * must be started with { type: "module" }.
 */

const INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/"

import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs"

/** Fallback names if loadPackagesFromImports did not fetch a known library. */
const PACKAGE_HINTS = [
  { pattern: /\bnumpy\b/, name: "numpy", label: "NumPy" },
  { pattern: /\bpandas\b/, name: "pandas", label: "pandas" },
  { pattern: /\bsklearn\b/, name: "scikit-learn", label: "scikit-learn" },
  { pattern: /\bmatplotlib\b/, name: "matplotlib", label: "Matplotlib" },
]

const CAPTURE_HELPER = `
def _alc_capture_figures():
    images = []
    try:
        import matplotlib.pyplot as plt
    except Exception:
        return images
    import base64, io
    for num in list(plt.get_fignums()):
        fig = plt.figure(num)
        fig.patch.set_facecolor("white")
        # A short figure fits a phone screen under the editor.
        fig.set_size_inches(6.2, 3.3, forward=True)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=120, bbox_inches="tight", facecolor="white")
        images.append(base64.b64encode(buf.getvalue()).decode("ascii"))
    plt.close("all")
    return images
`

let pyodide = null
let booting = null

function post(message) {
  self.postMessage(message)
}

function boot() {
  if (pyodide) return Promise.resolve(pyodide)
  if (!booting) {
    booting = (async () => {
      post({ type: "status", text: "Downloading Python…" })
      const instance = await loadPyodide({
        indexURL: INDEX_URL,
        stdout: () => {},
        stderr: () => {},
      })
      instance.runPython(CAPTURE_HELPER, { dedent: false })
      pyodide = instance
      post({ type: "ready" })
      return instance
    })()
    booting.catch((error) => {
      booting = null
      post({ type: "fatal", text: errorText(error) })
    })
  }
  return booting
}

boot()

function errorText(error) {
  return error && typeof error.message === "string" ? error.message : String(error)
}

function readableError(error) {
  const raw = errorText(error)
  const lines = raw.split("\n")
  const kept = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (
      line.includes("site-packages/pyodide") ||
      line.includes("/pyodide/code.py") ||
      line.includes("pyodide.asm")
    ) {
      const next = lines[i + 1]
      if (next && /^\s+\S/.test(next) && !next.includes('File "')) i += 1
      continue
    }
    kept.push(line)
  }
  const text = kept.join("\n").replaceAll("<exec>", "your code").trim()
  return (text || raw).slice(0, 6000)
}

function destroy(value) {
  if (value && typeof value.destroy === "function") {
    try {
      value.destroy()
    } catch {
      // The proxy was already destroyed.
    }
  }
}

function formatResult(result) {
  if (result == null) return null
  if (typeof result === "string") return result.length ? result.slice(0, 4000) : null
  if (typeof result === "number" || typeof result === "boolean") return String(result)
  if (typeof result === "bigint") return result.toString()
  if (typeof result.destroy === "function") {
    try {
      if (result.type === "NoneType") return null
      const text = String(result)
      if (!text || text === "None" || text === "undefined") return null
      return text.slice(0, 4000)
    } finally {
      destroy(result)
    }
  }
  return String(result).slice(0, 4000)
}

function toStringList(proxy) {
  if (!proxy || typeof proxy.toJs !== "function") return []
  try {
    const value = proxy.toJs()
    if (!Array.isArray(value)) return []
    return value.filter((item) => typeof item === "string").slice(0, 6)
  } finally {
    destroy(proxy)
  }
}

function parseCheck(text) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
  const ok = lines.find((line) => line === "OK" || line.startsWith("OK:"))
  if (ok) {
    const message = ok === "OK" ? "That looks right." : ok.slice(3).trim()
    return { ok: true, message: message || "That looks right." }
  }
  const hint = lines.find((line) => line.startsWith("HINT:"))
  if (hint) return { ok: false, message: hint.slice(5).trim() || "Not quite yet." }
  if (!lines.length) return { ok: false, message: "Not quite yet. Read the task and try a change." }
  return { ok: false, message: lines.join(" ").slice(0, 500) }
}

function usesPlot(code) {
  return /\bmatplotlib\b|\bpyplot\b/.test(code)
}

let activeRun = 0

self.onmessage = async (event) => {
  const data = event.data
  if (!data || typeof data !== "object") return
  if (data.type === "hello") {
    if (pyodide) post({ type: "ready" })
    else post({ type: "status", text: "Downloading Python…" })
    return
  }
  if (data.type !== "run") return

  const runId = data.runId
  const code = typeof data.code === "string" ? data.code : ""
  const check = typeof data.check === "string" ? data.check : ""
  const token = ++activeRun
  let userNs = null

  try {
    const py = await boot()
    if (token !== activeRun) return

    py.setStdout({ batched: () => {} })
    py.setStderr({ batched: () => {} })
    post({ type: "status", runId, text: "Loading packages…" })

    await py.loadPackagesFromImports(`${code}\n${check}`, {
      messageCallback: (message) => {
        if (token === activeRun) post({ type: "status", runId, text: String(message) })
      },
    })

    for (const hint of PACKAGE_HINTS) {
      if (!hint.pattern.test(code) && !hint.pattern.test(check)) continue
      if (py.loadedPackages && py.loadedPackages[hint.name]) continue
      post({ type: "status", runId, text: `Loading ${hint.label}…` })
      await py.loadPackage(hint.name, {
        messageCallback: (message) => {
          if (token === activeRun) post({ type: "status", runId, text: String(message) })
        },
      })
    }

    if (token !== activeRun) return

    if (usesPlot(code)) {
      py.runPython(
        [
          "import matplotlib",
          'matplotlib.use("Agg", force=True)',
          "import matplotlib.pyplot as plt",
          "def _alc_show(*args, **kwargs):",
          "    return None",
          "plt.show = _alc_show",
        ].join("\n"),
        { dedent: false },
      )
    }

    const stdoutChunks = []
    const stderrChunks = []
    const pushCapped = (bucket, text, stream) => {
      const used = bucket.reduce((sum, part) => sum + part.length, 0)
      if (used >= 50000) return
      const piece = text.length > 50000 - used ? text.slice(0, 50000 - used) : text
      bucket.push(piece)
      post({ type: stream, runId, text: piece })
    }

    py.setStdout({ batched: (text) => pushCapped(stdoutChunks, String(text), "stdout") })
    py.setStderr({ batched: (text) => pushCapped(stderrChunks, String(text), "stderr") })
    post({ type: "status", runId, text: "Running…" })

    userNs = py.runPython("dict()")
    let error = null
    let resultText = null
    try {
      const result = await py.runPythonAsync(code, {
        filename: "session.py",
        globals: userNs,
        locals: userNs,
        dedent: false,
      })
      resultText = formatResult(result)
    } catch (err) {
      error = readableError(err)
    }

    let checkResult = null
    if (!error && check.trim()) {
      const checkLines = []
      py.setStdout({ batched: (text) => checkLines.push(String(text)) })
      py.setStderr({ batched: () => {} })
      try {
        const checkValue = await py.runPythonAsync(check, {
          filename: "check.py",
          globals: userNs,
          locals: userNs,
          dedent: true,
        })
        destroy(checkValue)
        checkResult = parseCheck(checkLines.join("\n"))
      } catch (err) {
        const tail = readableError(err).split("\n").filter(Boolean).pop()
        checkResult = { ok: false, message: tail || "The check could not run." }
      }
    }

    let figures = []
    if (!error) {
      try {
        figures = toStringList(py.runPython("_alc_capture_figures()"))
      } catch {
        figures = []
      }
    }

    if (token !== activeRun) return
    post({ type: "done", runId, error, resultText, figures, check: checkResult })
  } catch (err) {
    if (token !== activeRun) return
    post({
      type: "done",
      runId,
      error: readableError(err),
      resultText: null,
      figures: [],
      check: null,
    })
  } finally {
    destroy(userNs)
  }
}
