import containerSvg from 'lucide-static/icons/container.svg'
import terminalSvg from 'lucide-static/icons/square-terminal.svg'

function cleanSvg(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/gu, '')
    .replace(/\sclass="[^"]*"/u, '')
    .replace(/\s+/gu, ' ')
    .trim()
}

/**
 * CSS mask URL for the native workspace-folder slot. Docker and plain SSH are
 * different execution targets, so they get different shapes as well as colors.
 * @param {'docker'|'ssh'} [kind]
 */
export function workspaceIconMask(kind = 'ssh') {
  const svg = cleanSvg(kind === 'docker' ? containerSvg : terminalSvg)
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
