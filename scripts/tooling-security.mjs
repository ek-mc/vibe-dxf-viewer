import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { createServer } from 'vite';

// Load actual Vite virtual modules with attacker-controlled quotes/newlines.
// Generated JavaScript must parse and must never execute the suffix as code.
const server = await createServer({ server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true } });
try {
  for (const prefix of ['__vite-browser-external:', '__vite-optional-peer-dep:']) {
    const suffix = 'probe"); globalThis.__viteSecurityCanary = true; //\n` ${process} :peer:parent';
    const result = await server.environments.client.pluginContainer.load(prefix + suffix);
    assert.ok(result, `Vite must handle ${prefix}`);
    const code = typeof result === 'string' ? result : result.code;
    delete globalThis.__viteSecurityCanary;
    try { await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64')); }
    catch (error) {
      // Optional peer module deliberately throws; syntax errors are regressions.
      assert.notEqual(error.name, 'SyntaxError');
      assert.match(error.message, /Could not resolve/);
    }
    assert.equal(globalThis.__viteSecurityCanary, undefined);
  }
} finally { await server.close(); }

// Exercise the real Babel-resolved semver, with a hard process deadline for ReDoS.
const require = createRequire(import.meta.url);
const plugin = createRequire(require.resolve('@vitejs/plugin-react'));
const babel = createRequire(plugin.resolve('@babel/core'));
const semverPath = babel.resolve('semver');
const result = spawnSync(process.execPath, ['-e', `
 const assert = require('node:assert/strict');
 const semver = require(${JSON.stringify(semverPath)});
 assert.equal(semver.satisfies('6.3.2', '^6.3.0'), true);
 assert.equal(semver.satisfies('7.0.0', '^6.3.0'), false);
 assert.equal(semver.validRange('1' + ' '.repeat(500000) + 'x'), '>=1.0.0 <2.0.0');
`], { timeout: 5000, encoding: 'utf8' });
assert.ifError(result.error);
assert.equal(result.status, 0, result.stderr);
console.log('Vite virtual-module injection and actual Babel semver regression checks passed');
