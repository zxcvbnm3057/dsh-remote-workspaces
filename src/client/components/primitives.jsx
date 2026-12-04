import { h } from '../core/jsx.js'
import { Modal as DshModal } from '@deepseek-ai/dsh-client-ui-primitives'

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
 * Thin adapter over the DSH native Modal. Keeping the wrapper API lets the
 * feature modules pass localized labels and their own body/footer while the
 * DSH primitive owns the portal, mask, focus entry/return, Escape handling,
 * and warning tone.
 */
export function Modal({ open, title, description, closeLabel = 'Close', onClose, children, footer, width = 'md', tone, className = '' }) {
  return h(DshModal, {
    open,
    title,
    description,
    closeLabel,
    onClose,
    footer,
    tone,
    className: `drw-native-modal drw-native-modal-${width} ${className}`.trim(),
    contentClassName: 'drw-native-dialog-content',
  }, children === undefined ? undefined : h('div', { className: 'drw-native-dialog-body' }, children))
}

export function Divider() {
  return h('hr', { className: 'drw-divider' })
}

export function KeyValue({ label, children }) {
  return h('div', { className: 'drw-kv' },
    h('span', { className: 'drw-kv-label' }, label),
    h('span', { className: 'drw-kv-value' }, children))
}
