/**
 * Remote process supervision. A remote command runs under a small shell
 * supervisor that records the real process-group id. A dropped SSH channel
 * (or an explicit abort) sends TERM then KILL to that group, so the remote
 * side does not keep running after the local SSH exits.
 */

import { randomUUID } from 'node:crypto'
import { shellQuote } from '../core/paths.js'

/** @returns {string} a private pid-file path outside every workspace. */
export function processToken() {
  return `/tmp/dsh-remote-${randomUUID()}.pid`
}

/** @param {string} token */
function trapBody(token) {
  return `if [ -f ${shellQuote(token)} ]; then p=$(cat ${shellQuote(token)} 2>/dev/null) || true; if [ -n "$p" ]; then kill -TERM "-$p" 2>/dev/null || true; sleep 0.2; kill -KILL "-$p" 2>/dev/null || true; fi; rm -f ${shellQuote(token)}; fi`
}

/** @param {string} token @param {string} line */
function supervise(line, token) {
  return [
    `trap ${shellQuote(trapBody(token))} HUP INT TERM`,
    `trap ${shellQuote(`rm -f ${shellQuote(token)}`)} EXIT`,
    line,
    'status=$?',
    `rm -f ${shellQuote(token)}`,
    'trap - EXIT',
    'exit "$status"',
  ].join('\n')
}

/** @param {string} command @param {string} token */
export function superviseShell(command, token) {
  const inner = `${shellQuote(`printf '%s' "$$" > ${shellQuote(token)}; exec sh -c ${shellQuote(command)}`)}`
  return supervise([
    'if command -v setsid >/dev/null 2>&1; then',
    `  setsid sh -c ${inner}`,
    'else',
    `  sh -c ${inner}`,
    'fi',
  ].join('\n'), token)
}

/** @param {readonly string[]} argv @param {string} token */
export function superviseArgv(argv, token) {
  const args = argv.map(shellQuote).join(' ')
  const inner = shellQuote(`printf '%s' "$$" > ${shellQuote(token)}; exec "$@"`)
  return supervise([
    'if command -v setsid >/dev/null 2>&1; then',
    `  setsid sh -c ${inner} _ ${args}`,
    'else',
    `  sh -c ${inner} _ ${args}`,
    'fi',
  ].join('\n'), token)
}

/** @param {string} token */
export function killScript(token) {
  return trapBody(token)
}
