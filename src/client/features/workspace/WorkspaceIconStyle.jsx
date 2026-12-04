import { h } from '../../core/jsx.js'
import { useDescriptors } from '../../core/api.js'
import { workspaceIconMask } from './workspace-icon.js'
import { badges as badgeCss } from '../../styles/index.js'

/**
 * Replaces the native folder glyph of every registered remote workspace with
 * a Lucide container/globe icon. DSH exposes no workspace-row icon slot, so
 * this is a scoped CSS mask over the row's first icon span; local workspaces
 * keep their folder.
 */
export function WorkspaceIconStyle() {
  const descriptors = useDescriptors()
  const rules = (descriptors.workspaces ?? []).map(record => {
    const mask = workspaceIconMask(record.docker ? 'docker' : 'ssh')
    const color = record.docker
      ? '#4f8cff'
      : '#35c46a'
    return `[data-row-key="workspace:${record.workspaceId}"] > span:first-child{background-color:${color};-webkit-mask:${mask} center / 16px 16px no-repeat;mask:${mask} center / 16px 16px no-repeat}`
      + `[data-row-key="workspace:${record.workspaceId}"] > span:first-child > svg{display:none}`
  }).join('\n')
  return h('style', { 'data-dsh-remote-workspace-icons': 'true' }, `${badgeCss}\n${rules}`)
}
