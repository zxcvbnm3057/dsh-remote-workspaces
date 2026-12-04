import { h } from '../../core/jsx.js'

export function isMarkdown(path) { return /[.](?:md|markdown|mdx)$/iu.test(String(path ?? '')) }

export function MarkdownPreview({ text }) {
  const blocks = []
  const lines = String(text).split(/\r?\n/u)
  let code = null
  let paragraph = []
  const flush = () => {
    if (paragraph.length > 0) { blocks.push(h('p', { key: `p${blocks.length}` }, paragraph.join(' '))); paragraph = [] }
  }
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      flush()
      if (code === null) code = []
      else { blocks.push(h('pre', { key: `c${blocks.length}` }, h('code', null, code.join('\n')))); code = null }
      continue
    }
    if (code !== null) { code.push(line); continue }
    const heading = line.match(/^(#{1,6})\s+(.*)$/u)
    if (heading !== null) { flush(); blocks.push(h(`h${heading[1].length}`, { key: `h${blocks.length}` }, heading[2])); continue }
    if (/^\s*[-*+]\s+/u.test(line)) { flush(); blocks.push(h('li', { key: `l${blocks.length}` }, line.replace(/^\s*[-*+]\s+/u, ''))); continue }
    if (line.trim() === '') { flush(); continue }
    paragraph.push(line)
  }
  flush()
  if (code !== null) blocks.push(h('pre', { key: 'tailcode' }, h('code', null, code.join('\n'))))
  return h('div', { className: 'drw-markdown-preview' }, blocks)
}
