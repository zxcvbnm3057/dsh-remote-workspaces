import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import * as esbuild from 'esbuild'

const root = resolve(import.meta.dirname, '..')
const result = await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['src/client/index.js'],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: ['es2022'],
  // `ui-primitives` is a baseline module-table external; the shell serves
  // it, so never bundle a second copy (see DSH client-modules README).
  external: ['react', '@deepseek-ai/dsh-client-ui-primitives'],
  jsx: 'transform',
  jsxFactory: 'h',
  jsxFragment: 'Fragment',
  loader: { '.css': 'text', '.svg': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
  legalComments: 'none',
})
const body = result.outputFiles[0].text
const wrapper = `window.__ModuleLoader__.load({
  id: 'dsh-remote-workspaces',
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {
${body}
    })(module, module.exports, require);
    const ns = module.exports;
    const entry = typeof ns.createPlugin === 'function'
      ? ns.createPlugin
      : (ns.default && typeof ns.default.createPlugin === 'function' ? ns.default.createPlugin : ns.default);
    const plugin = typeof entry === 'function' ? entry() : entry;
    if (!plugin || typeof plugin.apply !== 'function') throw new Error('dsh-remote-workspaces client bundle did not export a plugin');
    return plugin;
  },
});
`
await writeFile(resolve(root, 'client.js'), wrapper)
console.log(`client.js ${wrapper.length} bytes`)
