/**
 * Error helpers shared by the host services. Keeping these in one place means
 * log lines and RPC messages stay consistent without importing a manager.
 */

/**
 * Normalize an unknown thrown value into a message safe to log or return.
 * @param {unknown} error
 * @returns {string}
 */
export function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}
