/** Per-workspace persistence for editor tabs, scroll offsets, and SCM view. */

const TAB_STATE_PREFIX = 'dsh-remote-workspaces:tabs:'
const SCM_VIEW_PREFIX = 'dsh-remote-workspaces:scm-view:'

function tabStateKey(root) { return `${TAB_STATE_PREFIX}${encodeURIComponent(String(root ?? ''))}` }
function scmViewKey(root) { return `${SCM_VIEW_PREFIX}${encodeURIComponent(String(root ?? ''))}` }

export const GRAPH_TAB = 'dsh-remote-workspaces://git-graph'

/** @param {string} root */
export function readScmView(root) {
  try { return localStorage.getItem(scmViewKey(root)) === 'tree' ? 'tree' : 'flat' } catch { return 'flat' }
}

export function readTabState(root) {
  try {
    const value = JSON.parse(localStorage.getItem(tabStateKey(root)) ?? 'null')
    return value !== null && Array.isArray(value.tabs) ? value : null
  } catch { return null }
}

export function writeTabState(root, tabs, activePath, scrolls) {
  try {
    localStorage.setItem(tabStateKey(root), JSON.stringify({
      activePath,
      tabs: tabs.map(tab => ({
        path: tab.path,
        kind: tab.kind,
        dirty: tab.dirty === true,
        text: tab.dirty === true ? String(tab.text ?? '').slice(0, 2 * 1024 * 1024) : undefined,
        version: tab.version,
        scrollTop: scrolls.get(tab.path)?.top ?? tab.scrollTop ?? 0,
        scrollLeft: scrolls.get(tab.path)?.left ?? tab.scrollLeft ?? 0,
      })),
    }))
  } catch { /* quota/private mode */ }
}


/** @param {string} root @param {'tree'|'flat'} view */
export function writeScmView(root, view) {
  try { localStorage.setItem(scmViewKey(root), view) } catch { /* quota/private mode */ }
}
