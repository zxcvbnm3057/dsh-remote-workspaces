import { useEffect } from 'react'
import { h } from '../../core/jsx.js'
import { queueFileOpen } from '../../core/file-open-queue.js'
import { parseFileAddress, resolveFileAddress } from '../../core/workspace-path.js'

/**
 * Resource tabs for `dsh-resource://file/**` are transient. The title is
 * rendered in the strip even for a background tab, so it is the reliable place
 * to hand the address to the single Files tab; the body alone only mounts once
 * the host activates the transient tab, which is exactly what can go wrong.
 */
export function FileOpenTitle({ useTabInfo, sessions, t }) {
  const tab = (() => { try { return useTabInfo?.()?.tab } catch { return undefined } })()
  const address = tab?.navigation?.address
  const params = tab?.navigation?.params
  const sessionId = tab?.sessionId
  useEffect(() => {
    if (tab === undefined) return
    const decoded = parseFileAddress(address)
    const target = resolveFileAddress(sessions, decoded, undefined)
    queueFileOpen({ address, params, sessionId })
    try {
      tab.actions.openTab('files', target === undefined ? undefined : { params: { openPath: target } })
    } catch { /* older DSH */ }
    const timer = setTimeout(() => {
      try { tab.actions.close() } catch { /* already closed */ }
    }, 0)
    return () => clearTimeout(timer)
    // The tab object is recreated by the host on every render; its address is
    // the stable identity. Depending on the object would re-run forwarding and
    // close/reopen the Files tab forever.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, sessionId, params?.openPath])
  return h('span', { className: 'drw-edit-tab-title' }, tab?.title ?? t('edit.title'))
}

/** Empty body kept for the short interval before the title closes the tab. */
export function FileOpenRouter() {
  return h('div', { className: 'drw-edit-empty' }, '…')
}
