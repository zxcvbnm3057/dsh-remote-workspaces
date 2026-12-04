/**
 * Ordered stylesheet parts. The numeric prefixes make the cascade explicit:
 * later files intentionally refine earlier ones, so keep this order stable.
 */
import foundation from './01-foundation.css'
import editor from './02-editor.css'
import preview from './03-preview.css'
import search from './04-search.css'
import git from './05-git.css'
import tabs from './06-tabs.css'
import workspace from './07-workspace.css'
import overrides from './08-overrides.css'
import badges from './badges.css'

export const stylesheet = [foundation, editor, preview, search, git, tabs, workspace, overrides].join('\n')
export { badges }
