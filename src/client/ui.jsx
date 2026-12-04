import { h } from './jsx.js'
import { useEffect, useRef } from 'react'
import css from './styles.css'

/** One style element carrying the plugin's component stylesheet. */
export function Styles() {
  return h('style', null, css)
}

function Icon({ size = 14, children }) {
  return h('svg', {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  }, children)
}

export function FolderIcon({ size }) {
  return h(Icon, { size }, h('path', { d: 'M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.6h5A1.5 1.5 0 0 1 14 6.1v6.4A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5z' }))
}

export function TerminalIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.4 }),
    h('path', { d: 'M5.2 6.4 6.8 8l-1.6 1.6M8 9.6h2.8' }))
}

export function ContainerIcon({ size }) {
  return h(Icon, { size },
    h('rect', { x: 2.5, y: 3.2, width: 11, height: 9.6, rx: 1.3 }),
    h('path', { d: 'M5.2 6.1v4M8 6.1v4M10.8 6.1v4' }))
}

export function Spinner({ label }) {
  return h('span', { className: 'drw-spinner-wrap', role: 'status' },
    h('span', { className: 'drw-spinner', 'aria-hidden': 'true' }),
    label ? h('span', null, label) : null)
}

export function Button({ variant = 'secondary', size = 'md', busy = false, children, ...rest }) {
  return h('button', {
    ...rest,
    type: rest.type ?? 'button',
    className: `drw-btn drw-btn-${variant} drw-btn-${size}${rest.className ? ` ${rest.className}` : ''}`,
    disabled: rest.disabled || busy,
  }, busy ? h(Spinner) : null, children)
}

export function IconButton({ label, children, ...rest }) {
  return h('button', {
    ...rest,
    type: 'button',
    className: 'drw-icon-button',
    'aria-label': label,
    title: label,
  }, children)
}

export function Field({ label, hint, error, children, className = '' }) {
  return h('label', { className: `drw-field ${className}`.trim() },
    h('span', { className: 'drw-field-label' }, label),
    children,
    hint ? h('span', { className: 'drw-field-hint' }, hint) : null,
    error ? h('span', { className: 'drw-field-error' }, error) : null)
}

export function Input(props) {
  return h('input', { ...props, className: `drw-input${props.className ? ` ${props.className}` : ''}` })
}

export function Select({ children, ...props }) {
  return h('select', { ...props, className: `drw-input drw-select${props.className ? ` ${props.className}` : ''}` }, children)
}

export function Checkbox({ label, hint, ...props }) {
  return h('label', { className: 'drw-check' },
    h('input', { ...props, type: 'checkbox' }),
    h('span', { className: 'drw-check-copy' },
      h('span', { className: 'drw-check-label' }, label),
      hint ? h('span', { className: 'drw-field-hint' }, hint) : null))
}

export function Callout({ tone = 'info', title, children }) {
  return h('div', { className: `drw-callout drw-callout-${tone}`, role: tone === 'error' ? 'alert' : 'status' },
    title ? h('div', { className: 'drw-callout-title' }, title) : null,
    children ? h('div', { className: 'drw-callout-body' }, children) : null)
}

export function Section({ title, description, actions, children, className = '' }) {
  return h('section', { className: `drw-section ${className}`.trim() },
    title || actions
      ? h('div', { className: 'drw-section-head' },
          h('div', { className: 'drw-section-copy' },
            title ? h('h3', { className: 'drw-section-title' }, title) : null,
            description ? h('p', { className: 'drw-section-description' }, description) : null),
          actions ? h('div', { className: 'drw-section-actions' }, actions) : null)
      : null,
    children)
}

export function Empty({ children }) {
  return h('div', { className: 'drw-empty' }, children)
}

/**
 * Native modal dialog. Using the platform dialog gives focus containment,
 * Escape handling and a real backdrop without a client UI dependency.
 */
export function Modal({ open, title, description, closeLabel = 'Close', onClose, children, footer, width = 'md' }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  if (!open) return null
  return h('dialog', {
    ref,
    className: `drw-dialog drw-dialog-${width}`,
    onCancel: event => { event.preventDefault(); onClose() },
    onMouseDown: event => { if (event.target === event.currentTarget) onClose() },
    'aria-label': title,
  },
    h(Styles),
    h('div', { className: 'drw-dialog-shell' },
      h('header', { className: 'drw-dialog-head' },
        h('div', null,
          h('h2', { className: 'drw-dialog-title' }, title),
          description ? h('p', { className: 'drw-dialog-description' }, description) : null),
        h(IconButton, { label: closeLabel, onClick: onClose }, '✕')),
      children,
      footer ? h('footer', { className: 'drw-dialog-foot' }, footer) : null))
}

export function Divider() {
  return h('hr', { className: 'drw-divider' })
}

export function KeyValue({ label, children }) {
  return h('div', { className: 'drw-kv' },
    h('span', { className: 'drw-kv-label' }, label),
    h('span', { className: 'drw-kv-value' }, children))
}
