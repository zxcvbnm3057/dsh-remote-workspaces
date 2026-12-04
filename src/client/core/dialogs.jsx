/**
 * One native DSH dialog host for confirmation, prompt, and alert flows.
 *
 * Feature modules call `confirmDialog` / `promptDialog` / `alertDialog` and
 * await the answer. The host is registered once in `shell.overlay`, so every
 * surface uses the shared DSH Modal (portal, mask, focus return, Escape) instead
 * of `window.confirm`, `window.prompt`, `window.alert`, or a hand-drawn dialog.
 */

import { useEffect, useState } from 'react'
import { h, Fragment } from './jsx.js'
import { Button, Input, Modal } from '@deepseek-ai/dsh-client-ui-primitives'

/** @type {Array<any>} */
const queue = []
/** @type {(() => void) | undefined} */
let listener
let sequence = 0

function notify() {
  listener?.()
}

function enqueue(request) {
  return new Promise(resolve => {
    queue.push({ ...request, id: ++sequence, resolve })
    notify()
  })
}

function finish(request, value) {
  const index = queue.indexOf(request)
  if (index === -1) return
  queue.splice(index, 1)
  request.resolve(value)
  notify()
}

/** @param {{title: string, description?: string, confirmLabel?: string, cancelLabel?: string, tone?: 'warning'}} options */
export function confirmDialog(options) {
  return enqueue({
    kind: 'confirm',
    confirmLabel: 'OK',
    cancelLabel: 'Cancel',
    tone: 'warning',
    ...options,
  })
}

/** @param {{title: string, description?: string, closeLabel?: string}} options */
export function alertDialog(options) {
  return enqueue({ kind: 'alert', closeLabel: 'Close', ...options })
}

/** @param {{title: string, description?: string, label?: string, initialValue?: string, placeholder?: string, confirmLabel?: string, cancelLabel?: string}} options */
export function promptDialog(options) {
  return enqueue({
    kind: 'prompt',
    label: '',
    initialValue: '',
    confirmLabel: 'OK',
    cancelLabel: 'Cancel',
    ...options,
  })
}

function PromptBody({ request, value, onChange, onSubmit }) {
  return h('label', { className: 'drw-native-dialog-field' },
    request.label ? h('span', null, request.label) : null,
    h(Input, {
      value,
      placeholder: request.placeholder ?? '',
      'data-modal-autofocus': 'true',
      onChange: event => onChange(event.target.value),
      onKeyDown: event => {
        if (event.key === 'Enter') {
          event.preventDefault()
          onSubmit()
        }
      },
    }))
}

function PromptDialog({ request }) {
  const [value, setValue] = useState(request.initialValue ?? '')
  const submit = () => {
    const text = value.trim()
    if (text === '') return
    finish(request, text)
  }
  return h(Modal, {
    open: true,
    width: 'sm',
    title: request.title,
    description: request.description,
    closeLabel: request.cancelLabel,
    onClose: () => finish(request, null),
    footer: h(Fragment, null,
      h(Button, { variant: 'outline', onClick: () => finish(request, null) }, request.cancelLabel),
      h(Button, { variant: 'primary', onClick: submit }, request.confirmLabel)),
  }, h(PromptBody, { request, value, onChange: setValue, onSubmit: submit }))
}

function ChoiceDialog({ request }) {
  return h(Modal, {
    open: true,
    width: 'sm',
    title: request.title,
    description: request.description,
    closeLabel: request.kind === 'confirm' ? request.cancelLabel : request.closeLabel,
    tone: request.kind === 'confirm' ? request.tone : undefined,
    onClose: () => finish(request, request.kind === 'confirm' ? false : undefined),
    footer: request.kind === 'confirm'
      ? h(Fragment, null,
          h(Button, { variant: 'outline', onClick: () => finish(request, false) }, request.cancelLabel),
          h(Button, { variant: 'primary', onClick: () => finish(request, true) }, request.confirmLabel))
      : h(Button, { variant: 'primary', onClick: () => finish(request, undefined) }, request.closeLabel),
  })
}

/** Mount once at `shell.overlay`. */
export function DialogHost() {
  const [current, setCurrent] = useState(queue[0] ?? null)
  useEffect(() => {
    const update = () => setCurrent(queue[0] ?? null)
    listener = update
    update()
    return () => {
      if (listener === update) listener = undefined
    }
  }, [])
  if (current === null) return null
  return current.kind === 'prompt'
    ? h(PromptDialog, { key: current.id, request: current })
    : h(ChoiceDialog, { key: current.id, request: current })
}
