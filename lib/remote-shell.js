/**
 * Path-routed bash executor: a remote workspace's commands are wrapped in one
 * `ssh` (or `ssh ... docker exec -i`) invocation and then handed to the
 * inherited local executor, which keeps the harness deadline, output capture,
 * background-job, and kill semantics unchanged. Local workdirs delegate to the
 * inherited sandboxed executor untouched.
 */

import { SandboxBashExecutor } from '@deepseek-ai/dsh-bash-sandbox'
import { hostWorkingDirectory, normalizeRemote, shellQuote } from './paths.js'
import { createCredentialFile, createRemoteCredentialFile, credentialFallbackCleanup, gitCredentialEnv, gitCredentialRows } from './git-credentials.js'
import { runtime } from './runtime.js'
import { processToken, superviseShell } from './remote-process.js'

const SSH = process.env.DSH_SSH_BINARY ?? '/usr/bin/ssh'

/** @param {Record<string, string> | undefined} env */
function envPrefix(env) {
  if (env === undefined) return ''
  const entries = Object.entries(env)
    .filter(([key, value]) => /^[A-Za-z_][A-Za-z0-9_]*$/u.test(key) && value !== undefined)
    .map(([key, value]) => `${key}=${shellQuote(String(value))}`)
  return entries.length === 0 ? '' : `env ${entries.join(' ')} `
}

/** @param {string} file */
function localCleanup(file) {
  return `rm -rf ${shellQuote(file.replace(/\/[^/]+$/u, ''))}`
}

/** Run the user shell body and remove the credential file on every exit path. */
function wrapperCommand(command, cleanup, directory) {
  const watcher = directory === undefined
    ? ''
    : `dsh_cred_parent=$$; dsh_cred_end=$(( $(date +%s) + 1800 )); dsh_cred_wd=$(nohup sh -c 'p=$1; d=$2; e=$3; while kill -0 "$p" 2>/dev/null && [ "$(date +%s)" -lt "$e" ]; do sleep 1; done; rm -rf "$d"' _ "$dsh_cred_parent" ${shellQuote(directory)} "$dsh_cred_end" >/dev/null 2>&1 & echo $!); `
  const finalCleanup = directory === undefined ? cleanup : `kill "$dsh_cred_wd" 2>/dev/null || true; ${cleanup}`
  return `${watcher}trap ${shellQuote(finalCleanup)} EXIT; ${command}; status=$?; ${finalCleanup}; trap - EXIT; exit $status`
}

/** Remote-aware bash executor. */
export class RemoteBashExecutor extends SandboxBashExecutor {
  /**
   * @param {import('@deepseek-ai/cordis').Context} ctx
   * @param {any} config
   */
  constructor(ctx, config) {
    super(ctx, config)
  }

  /**
   * @param {any} spec
   * @returns {{record: any, remotePath: string} | undefined}
   */
  _route(spec) {
    const workdir = spec.workdir
    if (typeof workdir !== 'string' || workdir.length === 0) return undefined
    try {
      const remote = runtime.registry.findRemote(normalizeRemote(workdir))
      if (remote !== undefined && !('ambiguous' in remote)) return { record: remote.record, remotePath: normalizeRemote(workdir) }
    } catch {
      // Not an absolute remote-path candidate.
    }
    return undefined
  }

  /** @param {any} spec */
  async execute(spec) {
    const wantsGit = /(^|[\s;&|()])git([\s;&|()]|$)/u.test(spec.command)
    const rows = wantsGit ? gitCredentialRows() : []
    const policy = spec.sandboxPolicy ?? this.ctx.sandboxPolicy.resolve()
    const routed = this._route(spec)
    if (routed === undefined) {
      let credential
      if (rows.length > 0) {
        try { credential = createCredentialFile(rows) } catch { credential = undefined }
      }
      const request = credential === undefined
        ? spec
        : {
            ...spec,
            dshEnv: { ...spec.dshEnv, ...gitCredentialEnv(credential.file) },
            command: wrapperCommand(spec.command, localCleanup(credential.file), credential.file.startsWith('/proc/') ? undefined : credential.file.replace(/\/[^/]+$/u, '')),
          }
      try {
        const execution = await super.execute({ ...request, sandboxPolicy: policy })
        if (credential !== undefined) {
          const cancel = credentialFallbackCleanup(credential.cleanup)
          execution.result().finally(() => { cancel(); credential.cleanup() })
        }
        return execution
      } catch (error) {
        credential?.cleanup()
        throw error
      }
    }
    if (policy.mode === 'read-only') {
      throw new Error('remote workspaces need workspace-write or danger-full-access; read-only mode cannot reach an SSH host')
    }
    const record = routed.record
    const connection = runtime.manager.connection(record.connectionId)
    const docker = record.docker
    let credential
    if (rows.length > 0) {
      try { credential = await createRemoteCredentialFile(runtime.transport, connection, rows, docker) } catch (error) {
        this.ctx.logger?.warn?.(`remote-workspaces: could not create temporary Git credential: ${String(error)}`)
      }
    }
    const request = credential === undefined
      ? spec
      : {
          ...spec,
          dshEnv: { ...spec.dshEnv, ...gitCredentialEnv(credential.file) },
          command: wrapperCommand(spec.command, credential.insideCleanup ?? credential.cleanup, credential.file.replace(/\/[^/]+$/u, '')),
        }
    const shell = docker?.shell === 'sh' ? 'sh' : 'bash'
    const env = envPrefix(request.dshEnv)
    const token = processToken()
    const supervised = superviseShell(request.command, token)
    const command = `${env}${shell} -c ${shellQuote(supervised)}`
    const remoteCommand = docker
      ? `exec docker exec -i -w ${shellQuote(routed.remotePath)} ${shellQuote(docker.containerName)} ${command}`
      : `cd ${shellQuote(routed.remotePath)} && exec ${command}`
    const args = await runtime.transport.baseArgs(connection, { interactive: false })
    const localCommand = [SSH, '-T', ...args, '--', remoteCommand].map(shellQuote).join(' ')
    try {
      return await super.execute({
        ...request,
        command: localCommand,
        workdir: hostWorkingDirectory(record),
        sandboxPolicy: policy,
      })
    } catch (error) {
      if (credential !== undefined) {
        await runtime.transport.run(connection, credential.cleanup, { timeoutMs: 30_000 }).catch(() => {})
      }
      throw error
    }
  }
}

export default RemoteBashExecutor
