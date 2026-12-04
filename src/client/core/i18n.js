import zh from '../../../locale/zh.json'
import en from '../../../locale/en.json'

const NAMESPACE = 'remote-workspaces'

function interpolate(text, params) {
  if (typeof text !== 'string' || params === undefined) return text
  return text.replace(/\{(\w+)\}/gu, (match, key) => params[key] === undefined ? match : String(params[key]))
}

/**
 * Register the plugin's UI dictionaries on the DSH locale service and return
 * one translator. Because the dictionaries live in the same standard locale
 * files as the plugin metadata, every user-visible string is a stable key.
 */
export function installLocale(ctx) {
  const register = (locale, dict) => {
    try { ctx.locale.register(NAMESPACE, locale, dict) } catch { /* already connected */ }
  }
  register('zh', zh.ui)
  register('en', en.ui)
  const bound = ctx.locale.bind(NAMESPACE)
  return (key, params) => interpolate(bound(key), params)
}
