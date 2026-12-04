/**
 * Page-level fullscreen presentation for the floating Files panel.
 *
 * Dockkit stores a floating rectangle in CSS variables on the float element.
 * The fullscreen class overrides those variables without touching the stored
 * layout, so removing the class returns the panel to its exact previous size
 * and position. A real drag removes the class before dockkit draws its preview,
 * which restores the original rectangle and lets the pointer take over.
 */

export const FILES_FLOAT_FULLSCREEN = 'drw-files-float-fullscreen'

function filesFloat(target) {
  if (!(target instanceof Element)) return undefined
  const float = target.closest('[data-dockkit-float]')
  return float !== null && float.querySelector('[data-drw-files-title]') !== null ? float : undefined
}

export function isFilesFloatFullscreen(host) {
  return host instanceof HTMLElement && host.classList.contains(FILES_FLOAT_FULLSCREEN)
}

/**
 * Install document-level listeners once. The Files title lives in a slot outside
 * the float element, so a capture-phase listener is the reliable way to see the
 * grip's double-click before dockkit's own pointer handling.
 * @returns {() => void}
 */
export function installFilesFloatFullscreen() {
  /** @type {{float: HTMLElement, x: number, y: number, pointerId: number} | undefined} */
  let armed

  const onDoubleClick = event => {
    const target = event.target instanceof Element ? event.target : null
    if (target === null || target.closest('button') !== null) return
    const grip = target.closest('[data-dockkit-float-grip]')
    if (grip === null) return
    const float = filesFloat(grip)
    if (float === undefined) return
    event.preventDefault()
    event.stopPropagation()
    float.classList.toggle(FILES_FLOAT_FULLSCREEN)
  }

  const onPointerDown = event => {
    const target = event.target instanceof Element ? event.target : null
    if (target === null) return
    const float = filesFloat(target)
    if (float === undefined || !float.classList.contains(FILES_FLOAT_FULLSCREEN)) return
    if (target.closest('[data-dockkit-float-resize]') !== null) {
      // A resize press should start from the restored rectangle immediately.
      float.classList.remove(FILES_FLOAT_FULLSCREEN)
      return
    }
    const grip = target.closest('[data-dockkit-float-grip]')
    if (grip === null || target.closest('button') !== null) return
    armed = { float, x: event.clientX, y: event.clientY, pointerId: event.pointerId }
  }

  const onPointerMove = event => {
    if (armed === undefined || event.pointerId !== armed.pointerId) return
    if (Math.hypot(event.clientX - armed.x, event.clientY - armed.y) < 3) return
    armed.float.classList.remove(FILES_FLOAT_FULLSCREEN)
    armed = undefined
  }

  const onPointerUp = event => {
    if (armed !== undefined && event.pointerId === armed.pointerId) armed = undefined
  }

  document.addEventListener('dblclick', onDoubleClick, true)
  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('pointermove', onPointerMove, true)
  window.addEventListener('pointerup', onPointerUp, true)
  window.addEventListener('pointercancel', onPointerUp, true)
  return () => {
    document.removeEventListener('dblclick', onDoubleClick, true)
    window.removeEventListener('pointerdown', onPointerDown, true)
    window.removeEventListener('pointermove', onPointerMove, true)
    window.removeEventListener('pointerup', onPointerUp, true)
    window.removeEventListener('pointercancel', onPointerUp, true)
  }
}
