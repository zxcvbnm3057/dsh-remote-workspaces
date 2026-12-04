import assert from 'node:assert/strict'
import { test } from 'node:test'

import { FILES_FLOAT_FULLSCREEN, installFilesFloatFullscreen } from '../src/client/features/files/float-fullscreen.js'

class FakeElement {
  constructor(name, attributes = {}) {
    this.name = name
    this.attributes = attributes
    this.parent = null
    this.children = []
    this.classes = new Set()
    this.classList = {
      contains: value => this.classes.has(value),
      add: value => { this.classes.add(value) },
      remove: value => { this.classes.delete(value) },
      toggle: value => { this.classes.has(value) ? this.classes.delete(value) : this.classes.add(value) },
    }
  }

  append(child) {
    child.parent = this
    this.children.push(child)
    return child
  }

  closest(selector) {
    let current = this
    while (current !== null) {
      if (selector === 'button' && current.name === 'button') return current
      if (selector.startsWith('[') && current.attributes[selector.slice(1, -1)] !== undefined) return current
      current = current.parent
    }
    return null
  }

  querySelector(selector) {
    const attribute = selector.startsWith('[') ? selector.slice(1, -1) : undefined
    const visit = node => {
      for (const child of node.children) {
        if (attribute !== undefined && child.attributes[attribute] !== undefined) return child
        const found = visit(child)
        if (found !== null) return found
      }
      return null
    }
    return visit(this)
  }
}

function harness() {
  const listeners = new Map()
  const add = (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, new Set())
    listeners.get(type).add(fn)
  }
  const remove = (type, fn) => { listeners.get(type)?.delete(fn) }
  const emit = (type, event) => { for (const fn of listeners.get(type) ?? []) fn(event) }
  globalThis.Element = FakeElement
  globalThis.document = { addEventListener: add, removeEventListener: remove }
  globalThis.window = { addEventListener: add, removeEventListener: remove }
  return { emit }
}

test('double-click fills the floating Files panel and a drag restores it', () => {
  const { emit } = harness()
  const dispose = installFilesFloatFullscreen()
  try {
    const float = new FakeElement('float', { 'data-dockkit-float': 'float1' })
    const grip = float.append(new FakeElement('grip', { 'data-dockkit-float-grip': 'float1' }))
    const title = grip.append(new FakeElement('title', { 'data-drw-files-title': 'true' }))
    const event = target => ({ target, preventDefault() {}, stopPropagation() {} })

    emit('dblclick', event(title))
    assert.equal(float.classList.contains(FILES_FLOAT_FULLSCREEN), true)
    emit('dblclick', event(title))
    assert.equal(float.classList.contains(FILES_FLOAT_FULLSCREEN), false)

    emit('dblclick', event(title))
    assert.equal(float.classList.contains(FILES_FLOAT_FULLSCREEN), true)
    emit('pointerdown', { target: title, pointerId: 1, clientX: 10, clientY: 10 })
    emit('pointermove', { target: title, pointerId: 1, clientX: 20, clientY: 20 })
    assert.equal(float.classList.contains(FILES_FLOAT_FULLSCREEN), false)
  } finally {
    dispose()
  }
})

test('non-Files floats and header buttons are left alone', () => {
  const { emit } = harness()
  const dispose = installFilesFloatFullscreen()
  try {
    const other = new FakeElement('float', { 'data-dockkit-float': 'float2' })
    const grip = other.append(new FakeElement('grip', { 'data-dockkit-float-grip': 'float2' }))
    emit('dblclick', { target: grip, preventDefault() {}, stopPropagation() {} })
    assert.equal(other.classList.contains(FILES_FLOAT_FULLSCREEN), false)

    const float = new FakeElement('float', { 'data-dockkit-float': 'float1' })
    const filesGrip = float.append(new FakeElement('grip', { 'data-dockkit-float-grip': 'float1' }))
    filesGrip.append(new FakeElement('title', { 'data-drw-files-title': 'true' }))
    const button = filesGrip.append(new FakeElement('button'))
    emit('dblclick', { target: button, preventDefault() {}, stopPropagation() {} })
    assert.equal(float.classList.contains(FILES_FLOAT_FULLSCREEN), false)
  } finally {
    dispose()
  }
})
