import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { h } from '../../core/jsx.js'
import { basename } from '../../core/path.js'
import { workspaceFileUrl } from '../../core/file-kinds.js'
import { MinusIcon, PlusIcon } from '../../components/ui.jsx'

function formatBytes(value) {
  const bytes = Number(value)
  if (!Number.isFinite(bytes) || bytes < 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function hexDump(bytes) {
  const lines = []
  const limit = Math.min(bytes.length, 32 * 1024)
  for (let offset = 0; offset < limit; offset += 16) {
    const chunk = [...bytes.slice(offset, offset + 16)]
    const hex = chunk.map(value => value.toString(16).padStart(2, '0')).join(' ')
    const ascii = chunk.map(value => value >= 32 && value < 127 ? String.fromCharCode(value) : '.').join('')
    lines.push(`${offset.toString(16).padStart(8, '0')}  ${hex.padEnd(47, ' ')}  ${ascii}`)
  }
  return `${lines.join('\n')}${bytes.length > limit ? `\n\n… ${formatBytes(bytes.length - limit)} not shown` : ''}`
}

function HexPreview({ path, name, onBack, t }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    fetch(workspaceFileUrl(path), { credentials: 'same-origin' })
      .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.arrayBuffer() })
      .then(buffer => { if (active) setText(hexDump(new Uint8Array(buffer))) })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : String(cause)) })
    return () => { active = false }
  }, [path])
  return h('div', { className: 'drw-hex-panel' },
    h('div', { className: 'drw-hex-head' },
      h('span', null, `${name} · ${t('edit.hexTitle')}`),
      h('button', { type: 'button', className: 'drw-mini-btn', onClick: onBack }, t('edit.preview'))),
    error ? h('div', { className: 'drw-edit-error' }, error) : null,
    text === '' ? h('div', { className: 'drw-search-empty' }, t('edit.loadingFiles')) : h('pre', { className: 'drw-hex-code' }, text))
}

function BinaryPrompt({ path, name, size, t }) {
  const [hex, setHex] = useState(false)
  if (hex) return h(HexPreview, { path, name, onBack: () => setHex(false), t })
  const url = workspaceFileUrl(path)
  return h('div', { className: 'drw-preview-binary' },
    h('div', { className: 'drw-preview-icon' }, '▦'),
    h('div', { className: 'drw-preview-title' }, name),
    h('div', { className: 'drw-preview-caption' }, `${t('edit.binaryFile')}${size === undefined ? '' : ` · ${formatBytes(size)}`}`),
    h('div', { className: 'drw-preview-caption' }, t('edit.binaryHint')),
    h('div', { className: 'drw-preview-actions' },
      h('button', { type: 'button', className: 'drw-mini-btn', onClick: () => setHex(true) }, t('edit.hexPreview')),
      h('a', { className: 'drw-preview-download', href: url, download: name }, t('edit.download'))))
}

function ImagePreview({ path, name, size, onFail, t }) {
  const [zoom, setZoom] = useState(1)
  const [fit, setFit] = useState(true)
  const [natural, setNatural] = useState(null)
  const stage = useRef(null)
  const zoomRef = useRef(zoom)
  const fitRef = useRef(fit)
  const drag = useRef(null)
  const anchor = useRef(null)
  const url = workspaceFileUrl(path)
  useEffect(() => { zoomRef.current = zoom }, [zoom])
  useEffect(() => { fitRef.current = fit }, [fit])
  const clampZoom = value => Math.min(8, Math.max(0.1, value))
  const image = () => stage.current?.querySelector('img')
  const fittedScale = () => {
    const img = image()
    if (fitRef.current && img?.naturalWidth > 0) return img.getBoundingClientRect().width / img.naturalWidth
    return zoomRef.current
  }
  const centerAnchor = () => {
    if (stage.current === null) return undefined
    const rect = stage.current.getBoundingClientRect()
    return { fx: 0.5, fy: 0.5, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }
  }
  const zoomTo = (value, target = centerAnchor()) => {
    anchor.current = target
    setFit(false)
    setZoom(clampZoom(value))
  }
  const resetFit = () => {
    anchor.current = null
    setFit(true)
    if (stage.current !== null) {
      stage.current.scrollLeft = 0
      stage.current.scrollTop = 0
    }
  }
  useEffect(() => {
    const el = stage.current
    if (el === null) return undefined
    const onWheel = event => {
      event.preventDefault()
      event.stopPropagation()
      const img = image()
      const imageRect = img?.getBoundingClientRect()
      const fx = imageRect !== undefined && imageRect.width > 0 ? (event.clientX - imageRect.left) / imageRect.width : 0.5
      const fy = imageRect !== undefined && imageRect.height > 0 ? (event.clientY - imageRect.top) / imageRect.height : 0.5
      const base = fittedScale()
      const next = clampZoom(base * (event.deltaY < 0 ? 1.12 : 1 / 1.12))
      if (Math.abs(next - base) < 0.0001) return
      anchor.current = { fx, fy, clientX: event.clientX, clientY: event.clientY }
      setFit(false)
      setZoom(next)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])
  useLayoutEffect(() => {
    const pending = anchor.current
    const el = stage.current
    const img = image()
    if (pending === undefined || pending === null || el === null || img === null) return
    anchor.current = null
    const rect = img.getBoundingClientRect()
    const targetX = rect.left + pending.fx * rect.width
    const targetY = rect.top + pending.fy * rect.height
    el.scrollLeft += targetX - pending.clientX
    el.scrollTop += targetY - pending.clientY
  }, [zoom, fit, natural])
  const startDrag = event => {
    if (event.button !== 0 || stage.current === null) return
    event.preventDefault(); event.stopPropagation()
    drag.current = { x: event.clientX, y: event.clientY, left: stage.current.scrollLeft, top: stage.current.scrollTop }
    stage.current.setPointerCapture(event.pointerId)
    stage.current.classList.add('is-dragging')
  }
  const moveDrag = event => {
    if (drag.current === null || stage.current === null) return
    event.preventDefault(); event.stopPropagation()
    stage.current.scrollLeft = drag.current.left - (event.clientX - drag.current.x)
    stage.current.scrollTop = drag.current.top - (event.clientY - drag.current.y)
  }
  const endDrag = event => {
    if (drag.current === null || stage.current === null) return
    event.stopPropagation()
    drag.current = null
    stage.current.classList.remove('is-dragging')
    if (stage.current.hasPointerCapture(event.pointerId)) stage.current.releasePointerCapture(event.pointerId)
  }
  return h('div', { className: 'drw-preview-image' },
    h('div', { className: 'drw-image-tools' },
      h('button', { type: 'button', className: 'drw-mini-btn', title: t('edit.zoomOut'), onClick: () => zoomTo(fittedScale() / 1.25) }, h(MinusIcon, { size: 14 })),
      h('span', { className: 'drw-image-zoom' }, fit ? 'Fit' : `${Math.round(zoom * 100)}%`),
      h('button', { type: 'button', className: 'drw-mini-btn', title: t('edit.zoomIn'), onClick: () => zoomTo(fittedScale() * 1.25) }, h(PlusIcon, { size: 14 })),
      h('button', { type: 'button', className: `drw-mini-btn${fit ? ' is-on' : ''}`, onClick: resetFit }, t('edit.fitImage')),
      h('button', { type: 'button', className: `drw-mini-btn${!fit && zoom === 1 ? ' is-on' : ''}`, onClick: () => zoomTo(1) }, '1:1')),
    h('div', {
      ref: stage,
      className: 'drw-image-stage',
      onPointerDown: startDrag,
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
      h('div', { className: `drw-image-canvas${fit ? ' is-fit' : ' is-zoom'}` },
        h('img', {
          src: url, alt: name, onError: onFail, draggable: false,
          onLoad: event => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }),
          onDragStart: event => { event.preventDefault(); event.stopPropagation() },
          style: fit
            ? { maxWidth: '100%', maxHeight: '100%' }
            : { width: natural === null ? undefined : `${natural.width * zoom}px`, height: natural === null ? undefined : `${natural.height * zoom}px`, maxWidth: 'none', maxHeight: 'none' },
        }))),
    h('div', { className: 'drw-preview-caption' }, `${name}${size === undefined ? '' : ` · ${formatBytes(size)}`}`))
}

/** VS Code-like read-only preview for media and binary workspace files. */
export function FilePreview({ path, kind, size, t }) {
  const [failed, setFailed] = useState(false)
  const name = basename(path)
  if (failed) return h(BinaryPrompt, { path, name, size, t })
  if (kind === 'image') return h(ImagePreview, { path, name, size, onFail: () => setFailed(true), t })
  if (kind === 'pdf') {
    const url = workspaceFileUrl(path)
    return h('div', { className: 'drw-preview-pdf' },
      h('iframe', { src: url, title: name }),
      h('a', { className: 'drw-preview-download', href: url, download: name }, t('edit.download')))
  }
  if (kind === 'video') {
    return h('div', { className: 'drw-preview-media' },
      h('video', { src: workspaceFileUrl(path), controls: true, preload: 'metadata', onError: () => setFailed(true) }),
      h('div', { className: 'drw-preview-caption' }, `${name}${size === undefined ? '' : ` · ${formatBytes(size)}`}`))
  }
  if (kind === 'audio') {
    return h('div', { className: 'drw-preview-media is-audio' },
      h('div', { className: 'drw-preview-icon' }, '♫'),
      h('div', { className: 'drw-preview-title' }, name),
      h('audio', { src: workspaceFileUrl(path), controls: true, onError: () => setFailed(true) }),
      h('div', { className: 'drw-preview-caption' }, size === undefined ? '' : formatBytes(size)))
  }
  return h(BinaryPrompt, { path, name, size, t })
}
