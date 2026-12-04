/**
 * Agent-facing counterpart of the workspace dialog: list remote workspaces
 * and connections, create a remote workspace (optionally with a container),
 * and run the routed end-to-end self-test.
 */

import { defineTool } from '@deepseek-ai/dsh-tools'

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {any} manager
 */
export function registerRemoteWorkspaceTool(ctx, manager) {
  const tool = defineTool({
    name: 'remote_workspace',
    description: [
      'Manage remote SSH/Docker workspaces. `list` shows configured connections and registered remote workspaces.',
      '`create` registers a DSH workspace backed by an existing or new remote directory, optionally starting a Docker dev container that mounts that directory.',
      '`selftest` exercises the routed filesystem and shell for one workspace and reports each step.',
      'Creating a workspace does not open it; the user opens it from the sidebar.',
    ].join(' '),
    parameters: {
      action: { type: 'string', required: true, enum: ['list', 'create', 'selftest'], description: 'Operation to perform.' },
      connectionId: { type: 'string', description: 'Remote connection id for create.' },
      remotePath: { type: 'string', description: 'Absolute remote directory for create; created when missing.' },
      title: { type: 'string', description: 'Optional workspace title.' },
      docker: {
        type: 'object',
        description: 'Optional Docker dev environment: { enabled, image, installTools, containerName }.',
        additionalProperties: false,
        properties: {
          enabled: { type: 'boolean', required: true, description: 'Create or reuse a development container.' },
          image: { type: 'string', description: 'Image reference, e.g. python:3.14-bookworm.' },
          installTools: { type: 'boolean', description: 'Install git/ripgrep/ruff/python-lsp-server in the container (default true).' },
          containerName: { type: 'string', description: 'Container name; defaults to dsh-<hash>.' },
        },
      },
      workspaceId: { type: 'string', description: 'Workspace id for selftest.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          ok: { type: 'boolean', required: true },
          message: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: value.message }],
    },
    async execute(args, exec) {
      exec.signal.throwIfAborted()
      switch (args.action) {
        case 'list': {
          const value = { connections: manager.connections.list(), workspaces: manager.workspaces.list() }
          return { ok: true, message: JSON.stringify(value, null, 2) }
        }
        case 'create': {
          if (!args.connectionId) throw new Error('connectionId is required for create')
          if (!args.remotePath) throw new Error('remotePath is required for create')
          const created = await manager.workspaces.create({
            connectionId: args.connectionId,
            remotePath: args.remotePath,
            title: args.title,
            docker: args.docker,
            signal: exec.signal,
          })
          return { ok: true, message: JSON.stringify(created, null, 2) }
        }
        case 'selftest': {
          if (!args.workspaceId) throw new Error('workspaceId is required for selftest')
          const result = await manager.selftest.run(args.workspaceId, { signal: exec.signal })
          return { ok: result.steps.every(step => step.ok), message: JSON.stringify(result, null, 2) }
        }
        default:
          throw new Error(`unsupported action ${String(args.action)}`)
      }
    },
  })
  return ctx.tools.register(tool)
}
