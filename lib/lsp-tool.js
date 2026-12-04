/**
 * Minimal `lsp` tool for profiles that do not ship the optional tool-lsp
 * package. It routes the four seam operations through ctx.lsp, whose provider
 * is the remote-aware one owned by this bundle.
 */

import { posix } from 'node:path'
import { defineTool } from '@deepseek-ai/dsh-tools'

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function registerRemoteLspTool(ctx) {
  if (ctx.tools.get('lsp') !== undefined) return () => {}
  const tool = defineTool({
    name: 'lsp',
    description: 'Query semantic code navigation through the execution environment that owns the workspace: go to definition, find references, go to implementation, or hover. Works in local, SSH and Docker workspaces.',
    parameters: {
      operation: { type: 'string', required: true, enum: ['goToDefinition', 'findReferences', 'goToImplementation', 'hover'], description: 'Semantic operation to run.' },
      file_path: { type: 'string', required: true, description: 'Source file, absolute or relative to the workspace root.' },
      line: { type: 'integer', required: true, description: 'One-based line number.' },
      character: { type: 'integer', required: true, description: 'One-based UTF-16 character position within the line.' },
      workspace_root: { type: 'string', description: 'Workspace root; defaults to the Session working directory.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: true,
        properties: {
          ok: { type: 'boolean', required: true },
          text: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted()
      const cwd = await ctx.workingDirectory.ensure(exec.agent, exec.signal)
      const root = typeof args.workspace_root === 'string' && args.workspace_root.startsWith('/') ? args.workspace_root : cwd
      const filePath = posix.isAbsolute(args.file_path) ? args.file_path : posix.join(root, args.file_path)
      const line = Number(args.line)
      const character = Number(args.character)
      if (!Number.isSafeInteger(line) || line < 1 || !Number.isSafeInteger(character) || character < 1) throw new Error('line and character must be positive integers')
      const result = await ctx.lsp.query({
        operation: args.operation,
        filePath,
        workspaceRoot: root,
        position: { line: line - 1, character: character - 1 },
      }, exec.signal)
      if (result.kind === 'hover') {
        return { ok: true, text: result.hover?.contents ?? '(no hover information)' }
      }
      if (result.locations.length === 0) return { ok: true, text: '(no locations)' }
      const lines = result.locations.map(location => {
        let path = location.uri
        try { path = decodeURIComponent(new URL(location.uri).pathname) } catch { /* non-file URI */ }
        return `${path}:${location.range.start.line + 1}:${location.range.start.character + 1}`
      })
      return { ok: true, text: lines.join('\n') }
    },
  })
  return ctx.tools.register(tool)
}
