import { useEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { useMinimap } from '../../core/editor-settings.js'

let monacoPromise
let loadingScript

function script(src) {
  if (loadingScript !== undefined) return loadingScript
  loadingScript = new Promise((resolve, reject) => {
    const element = document.createElement('script')
    element.src = src
    element.async = true
    element.onload = () => resolve()
    element.onerror = () => reject(new Error(`cannot load Monaco loader from ${src}`))
    document.head.appendChild(element)
  })
  return loadingScript
}

export function languageOf(path) {
  const name = String(path ?? '').split('/').at(-1)?.toLowerCase() ?? ''
  if (name === 'dockerfile' || name.endsWith('.dockerfile')) return 'dockerfile'
  const extension = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : ''
  return ({
    js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
    ts: 'typescript', tsx: 'typescript', mts: 'typescript', cts: 'typescript',
    json: 'json', jsonc: 'json', json5: 'json', md: 'markdown', markdown: 'markdown', mdx: 'mdx',
    css: 'css', scss: 'scss', less: 'less', html: 'html', htm: 'html', vue: 'html', svelte: 'html',
    xml: 'xml', yaml: 'yaml', yml: 'yaml', toml: 'ini', ini: 'ini', cfg: 'ini', conf: 'ini',
    py: 'python', pyi: 'python', sh: 'shell', bash: 'shell', zsh: 'shell', fish: 'shell',
    ps1: 'powershell', lua: 'lua', java: 'java', c: 'c', h: 'c', cc: 'cpp', cpp: 'cpp', hpp: 'cpp',
    cs: 'csharp', go: 'go', rs: 'rust', rb: 'ruby', php: 'php', sql: 'sql', kt: 'kotlin', kts: 'kotlin',
    swift: 'swift', dart: 'dart', v: 'verilog', sv: 'systemverilog', tcl: 'tcl', txt: 'plaintext', log: 'plaintext',
    env: 'ini', properties: 'ini', gitignore: 'plaintext', gitattributes: 'ini', editorconfig: 'ini',
  })[extension] ?? 'plaintext'
}

export function themeName() {
  const root = document.documentElement
  const declared = root.dataset.theme ?? root.getAttribute('data-color-scheme') ?? ''
  if (/dark/i.test(declared)) return 'vs-dark'
  if (/light/i.test(declared)) return 'vs'
  try {
    const bg = getComputedStyle(document.body).backgroundColor.match(/\d+/gu)?.map(Number)
    if (bg !== undefined && bg.length >= 3) {
      const luminance = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255
      return luminance < 0.45 ? 'vs-dark' : 'vs'
    }
  } catch { /* jsdom / detached document */ }
  return 'vs-dark'
}

/** One shared theme keeps normal editors from resetting the diff colors. */
export function ensureRemoteTheme(monaco) {
  const dark = themeName().includes('dark')
  const id = 'dsh-remote-editor'
  monaco.editor.defineTheme(id, {
    base: dark ? 'vs-dark' : 'vs',
    inherit: true,
    rules: [],
    colors: {
      'diffEditor.insertedTextBackground': dark ? '#2ea04366' : '#2ea04340',
      'diffEditor.removedTextBackground': dark ? '#f8514966' : '#f8514940',
      'diffEditor.insertedLineBackground': dark ? '#1b4721' : '#d7f5dd',
      'diffEditor.removedLineBackground': dark ? '#4b1f1f' : '#ffd7d5',
      'diffEditorGutter.insertedLineBackground': dark ? '#2ea04355' : '#b7e6c1',
      'diffEditorGutter.removedLineBackground': dark ? '#f8514955' : '#ffc9c6',
      'diffEditorOverview.insertedForeground': '#2ea04380',
      'diffEditorOverview.removedForeground': '#f8514980',
    },
  })
  return id
}

/** Load the vendored AMD Monaco bundle once. */
export function loadMonaco() {
  if (globalThis.monaco?.editor !== undefined) return Promise.resolve(globalThis.monaco)
  if (monacoPromise !== undefined) return monacoPromise
  monacoPromise = (async () => {
    const base = new URL('dsh-remote-workspaces/monaco/vs', document.baseURI).href.replace(/\/+$/u, '')
    if (typeof globalThis.require !== 'function') await script(`${base}/loader.js`)
    globalThis.require.config({ paths: { vs: base }, 'vs/nls': { availableLanguages: {} } })
    globalThis.MonacoEnvironment = {
      getWorkerUrl: () => `${base}/base/worker/workerMain.js`,
    }
    await new Promise((resolve, reject) => {
      globalThis.require(['vs/editor/editor.main'], resolve, reject)
    })
    if (globalThis.monaco?.editor === undefined) throw new Error('Monaco editor did not initialize')
    return globalThis.monaco
  })().catch(error => {
    monacoPromise = undefined
    throw error
  })
  return monacoPromise
}

/**
 * Real Monaco editor used by the workspace files page and file-resource tabs.
 * @param {{ path?: string, value: string, readOnly?: boolean, onChange?: (value: string) => void, onSave?: () => void }} props
 */
export function MonacoEditor({ path, value, readOnly = false, onChange, onSave, revealLine, revealColumn, revealNonce, initialScrollTop, initialScrollLeft, onScroll }) {
  const host = useRef(null)
  const editor = useRef(null)
  const applying = useRef(false)
  const callbacks = useRef({ onChange, onSave, onScroll })
  const [state, setState] = useState({ ready: false, error: '' })
  const [minimap] = useMinimap()
  callbacks.current = { onChange, onSave, onScroll }

  useEffect(() => {
    let disposed = false
    let subscription
    loadMonaco().then(monaco => {
      if (disposed || host.current === null) return
      const instance = monaco.editor.create(host.current, {
        value,
        language: languageOf(path),
        theme: ensureRemoteTheme(monaco),
        automaticLayout: true,
        readOnly,
        minimap: { enabled: minimap, showSlider: 'always', renderCharacters: false, maxColumn: 120 },
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
        fontSize: 13,
        lineHeight: 20,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        renderWhitespace: 'selection',
        padding: { top: 8, bottom: 8 },
        tabSize: 2,
        wordWrap: 'off',
        fixedOverflowWidgets: true,
      })
      editor.current = instance
      const contentSubscription = instance.onDidChangeModelContent(() => {
        if (!applying.current) callbacks.current.onChange?.(instance.getValue())
      })
      const scrollSubscription = instance.onDidScrollChange(() => {
        callbacks.current.onScroll?.(instance.getScrollTop(), instance.getScrollLeft())
      })
      subscription = { dispose: () => { scrollSubscription?.dispose?.(); contentSubscription?.dispose?.() } }
      if (Number.isFinite(initialScrollTop) && initialScrollTop > 0) instance.setScrollTop(initialScrollTop)
      if (Number.isFinite(initialScrollLeft) && initialScrollLeft > 0) instance.setScrollLeft(initialScrollLeft)
      const wheel = event => {
        if (!(event.target instanceof Element) || event.target.closest('.minimap') === null) return
        event.preventDefault()
        instance.setScrollTop(instance.getScrollTop() + event.deltaY)
      }
      host.current?.addEventListener('wheel', wheel, { passive: false })
      instance.onDidDispose?.(() => host.current?.removeEventListener('wheel', wheel))
      instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => callbacks.current.onSave?.())
      setState({ ready: true, error: '' })
    }).catch(error => {
      if (!disposed) setState({ ready: false, error: error instanceof Error ? error.message : String(error) })
    })
    return () => {
      disposed = true
      subscription?.dispose()
      editor.current?.dispose()
      editor.current = null
    }
    // Monaco owns the instance; path/value changes are handled by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const instance = editor.current
    if (instance === null || applying.current) return
    if (instance.getValue() === value) return
    applying.current = true
    try {
      instance.setValue(value)
      const monaco = globalThis.monaco
      if (monaco !== undefined) monaco.editor.setModelLanguage(instance.getModel(), languageOf(path))
    } finally { applying.current = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  useEffect(() => {
    const instance = editor.current
    if (instance === null) return
    instance.updateOptions({ readOnly })
  }, [readOnly])

  useEffect(() => {
    editor.current?.updateOptions({ minimap: { enabled: minimap } })
  }, [minimap])

  useEffect(() => {
    const instance = editor.current
    const monaco = globalThis.monaco
    if (instance === null || monaco === undefined || !Number.isSafeInteger(revealLine) || revealLine < 1) return
    const apply = () => {
      if (editor.current !== instance) return
      try {
        const model = instance.getModel()
        const line = Math.min(revealLine, Math.max(1, model?.getLineCount() ?? revealLine))
        instance.revealLineInCenter(line)
        instance.setPosition({ lineNumber: line, column: Math.max(1, revealColumn ?? 1) })
        instance.focus()
      } catch { /* model may be switching */ }
    }
    apply()
    const frame = requestAnimationFrame(apply)
    return () => cancelAnimationFrame(frame)
  }, [revealLine, revealColumn, revealNonce, state.ready])

  return h('div', { className: 'drw-monaco-wrap' },
    state.error !== '' ? h('div', { className: 'drw-edit-error' }, state.error) : null,
    h('div', { ref: host, className: 'drw-monaco-host', 'data-monaco-ready': state.ready ? 'true' : 'false' }),
    state.ready ? null : h('div', { className: 'drw-monaco-loading' }, 'Loading Monaco…'))
}
