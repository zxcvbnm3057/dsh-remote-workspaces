import { h } from '../core/jsx.js'
import { stylesheet } from '../styles/index.js'

/** One style element carrying the plugin's component stylesheet. */
export function Styles() {
  return h('style', null, stylesheet)
}
