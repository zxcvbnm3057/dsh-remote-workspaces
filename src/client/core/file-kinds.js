const IMAGE = new Set(['png', 'jpg', 'jpeg', 'jfif', 'gif', 'apng', 'webp', 'bmp', 'ico', 'avif', 'svg', 'tif', 'tiff', 'heic', 'heif'])
const PDF = new Set(['pdf'])
const VIDEO = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogv', 'avi', 'mkv', 'ts', 'mts', 'm2ts', '3gp'])
const AUDIO = new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'opus', 'oga', 'wma', 'aiff', 'aif'])
const TEXT = new Set([
  'txt', 'md', 'markdown', 'mdx', 'json', 'jsonc', 'json5', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf', 'properties',
  'env', 'py', 'pyi', 'ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'mjs', 'cjs', 'go', 'rs', 'java', 'kt', 'kts', 'c', 'h',
  'cc', 'cpp', 'cxx', 'hpp', 'cs', 'php', 'rb', 'sh', 'bash', 'zsh', 'fish', 'ps1', 'sql', 'html', 'htm', 'css', 'scss',
  'less', 'vue', 'svelte', 'lua', 'xml', 'gradle', 'gitignore', 'gitattributes', 'editorconfig', 'dockerfile',
])

export function extensionOf(path) {
  const name = String(path ?? '').split('/').at(-1)?.toLowerCase() ?? ''
  if (name === 'dockerfile' || name.endsWith('.dockerfile')) return 'dockerfile'
  return name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : ''
}

/** @param {string} path @returns {'text'|'image'|'pdf'|'video'|'audio'|'unknown'} */
export function fileKind(path) {
  const extension = extensionOf(path)
  if (TEXT.has(extension) || extension === '') return 'text'
  if (IMAGE.has(extension)) return 'image'
  if (PDF.has(extension)) return 'pdf'
  if (VIDEO.has(extension)) return 'video'
  if (AUDIO.has(extension)) return 'audio'
  return 'unknown'
}

export function isTextFile(path) { return fileKind(path) === 'text' }

/** Same-origin URL for inline bytes (images, PDF, media). */
export function workspaceFileUrl(path) {
  const url = new URL('api/dsh-remote-workspaces/file', document.baseURI)
  url.searchParams.set('path', path)
  return url.href
}
