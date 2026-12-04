import { useEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { ensureRemoteTheme, languageOf, loadMonaco } from './MonacoEditor.jsx'

/** Read-only Monaco side-by-side diff for a commit/file pair. */
export function MonacoDiffEditor({ path, original, modified }) {
  const host = useRef(null)
  const editor = useRef(null)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const revealFirstChange = () => {
    const diff = editor.current
    if (diff === null || diff === undefined) return
    const changes = diff.getLineChanges?.() ?? []
    if (changes.length === 0) return
    const first = changes[0]
    diff.getModifiedEditor?.().revealLineInCenter(first.modifiedStartLineNumber)
    diff.getOriginalEditor?.().revealLineInCenter(first.originalStartLineNumber)
  }

  useEffect(() => {
    let disposed = false
    let diff
    loadMonaco().then(monaco => {
      if (disposed || host.current === null) return
      const theme = ensureRemoteTheme(monaco)
      monaco.editor.setTheme(theme)
      diff = monaco.editor.createDiffEditor(host.current, {
        theme,
        automaticLayout: true,
        readOnly: true,
        minimap: { enabled: false },
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
        fontSize: 12,
        lineHeight: 19,
        scrollBeyondLastLine: false,
        renderOverviewRuler: false,
        originalEditable: false,
        renderLineHighlight: 'all',
        lineNumbersMinChars: 6,
        lineDecorationsWidth: 22,
        renderIndicators: true,
        glyphMargin: false,
      })
      editor.current = diff
      const language = languageOf(path)
      diff.setModel({
        original: monaco.editor.createModel(original, language),
        modified: monaco.editor.createModel(modified, language),
      })
      diff.onDidUpdateDiff?.(() => revealFirstChange())
      setReady(true)
      requestAnimationFrame(revealFirstChange)
    }).catch(cause => { if (!disposed) setError(cause instanceof Error ? cause.message : String(cause)) })
    return () => {
      disposed = true
      const models = editor.current?.getModel()
      editor.current?.dispose()
      models?.original?.dispose()
      models?.modified?.dispose()
      editor.current = null
    }
    // The model is updated by the effect below; creating the editor once is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const diff = editor.current
    const monaco = globalThis.monaco
    if (diff === null || monaco === undefined) return
    const previous = diff.getModel()
    const language = languageOf(path)
    const next = {
      original: monaco.editor.createModel(original, language),
      modified: monaco.editor.createModel(modified, language),
    }
    diff.setModel(next)
    previous?.original?.dispose()
    previous?.modified?.dispose()
    requestAnimationFrame(revealFirstChange)
  }, [path, original, modified])
  return h('div', { className: 'drw-diff-wrap' },
    error !== '' ? h('div', { className: 'drw-edit-error' }, error) : null,
    h('div', { ref: host, className: 'drw-diff-host', 'data-diff-ready': ready ? 'true' : 'false' }),
    ready ? null : h('div', { className: 'drw-monaco-loading' }, 'Loading diff…'))
}
