let service

/** Remember the frame-wide context-menu service for feature code. */
export function installContextMenu(instance) {
  service = instance
  return () => { if (service === instance) service = undefined }
}

/** Open a registered context menu at a pointer event. */
export function openContextMenu(kind, value, event) {
  if (event !== undefined) {
    event.preventDefault()
    event.stopPropagation()
  }
  service?.open(
    { kind, value },
    event === undefined ? undefined : { x: event.clientX, y: event.clientY },
  )
}

/** Copy text with a small fallback for browsers without the async API. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return
  } catch { /* fall through */ }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  area.select()
  try { document.execCommand('copy') } finally { area.remove() }
}
