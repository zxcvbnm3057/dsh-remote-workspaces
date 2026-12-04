import { useEffect } from 'react'
import { useDescriptors } from '../../core/api.js'

/**
 * The native Workspace hover card has no slot. Mark its content with the
 * remote/local kind; badges.css renders a compact pill from that attribute.
 */
export function WorkspaceHoverBadge({ t }) {
  const descriptors = useDescriptors()

  useEffect(() => {
    const workspaces = descriptors.workspaces ?? []
    let scheduled = false
    const apply = () => {
      for (const content of document.querySelectorAll('[class*="hoverContent"]')) {
        const path = content.querySelector('[class*="hoverPath"]')?.textContent?.trim()
        if (!path) continue
        const record = workspaces
          .filter(workspace => path === workspace.remotePath || path.startsWith(`${workspace.remotePath}/`))
          .sort((left, right) => right.remotePath.length - left.remotePath.length)[0]
        const remote = record !== undefined
        const docker = remote && record.docker !== null && record.docker !== undefined
        const label = remote
          ? t(docker ? 'hover.remoteDocker' : 'hover.remoteSsh')
          : t('hover.local')
        if (content.getAttribute('data-drw-hover-label') !== label) {
          content.setAttribute('data-drw-hover', remote ? 'remote' : 'local')
          content.setAttribute('data-drw-hover-label', label)
          if (docker) content.setAttribute('data-drw-docker', 'true')
          else content.removeAttribute('data-drw-docker')
        }
      }
    }
    const schedule = () => {
      if (scheduled) return
      scheduled = true
      queueMicrotask(() => { scheduled = false; apply() })
    }
    apply()
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    document.addEventListener('mouseover', schedule, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('mouseover', schedule, true)
    }
  }, [descriptors, t])

  return null
}
