const FLOAT_RECT_PREFIX = 'dsh-remote-workspaces:float-rect:'

function floatRectKey(root) {
  return `${FLOAT_RECT_PREFIX}${encodeURIComponent(String(root ?? ''))}`
}

export function readFloatRect(root) {
  try {
    const value = JSON.parse(localStorage.getItem(floatRectKey(root)) ?? 'null')
    return value !== null && ['x', 'y', 'width', 'height'].every(key => Number.isFinite(value[key])) ? value : undefined
  } catch { return undefined }
}

export function writeFloatRect(root, rect) {
  try { localStorage.setItem(floatRectKey(root), JSON.stringify(rect)) } catch { /* quota/private mode */ }
}
