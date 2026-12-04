/** POSIX-style helpers for the remote paths shown in the client UI. */

export function basename(path) {
  return String(path).split('/').at(-1) ?? String(path)
}

export function dirname(path) {
  const at = String(path).lastIndexOf('/')
  return at > 0 ? String(path).slice(0, at) : '/'
}
