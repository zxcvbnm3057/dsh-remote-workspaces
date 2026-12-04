/**
 * One-slot handoff between the transient `dsh-resource://file/**` tab and the
 * Files editor. The Files tab may not be mounted yet when the resource tab
 * opens, so this slot is consumed on mount as well as from the live event.
 */

let pending = null

export function queueFileOpen(detail) {
  pending = detail
  window.dispatchEvent(new CustomEvent('dsh-remote-open-address', { detail }))
}

export function takeFileOpen() {
  const detail = pending
  pending = null
  return detail
}
