// Exercise the real CLI: Crew's authentication profile does not select Vault storage.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const cli = fileURLToPath(new URL('../bin/wicked-vault.mjs', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'vault-profile-'));
let failures = 0;
try {
  for (const [i, profile] of [undefined, 'local', 'team', 'prod', ' TEAM '].entries()) {
    const cwd = join(scratch, String(i));
    mkdirSync(cwd);
    writeFileSync(join(cwd, 'evidence.txt'), 'profile proof\n');
    const env = { ...process.env, WICKED_VAULT_NO_BUS: '1', WICKED_STORE_URL: 'postgres://database.invalid/evidence?schema=estate_graph' };
    if (profile === undefined) delete env.WICKED_RUNTIME;
    else env.WICKED_RUNTIME = profile;
    const raw = (...args) => {
      const res = spawnSync(process.execPath, [cli, ...args], { cwd, env, encoding: 'utf8', timeout: 10000 });
      assert.equal(res.status, 0, res.error?.message ?? ((res.stdout ?? '') + (res.stderr ?? '')));
      return res.stdout;
    };
    const run = (...args) => JSON.parse(raw(...args));
    try {
      assert.match(raw('--help'), /USAGE/);
      assert.match(raw('--version'), /^\d+\.\d+\.\d+/);
      run('init'); // Pin the test's store before findRoot can search any ancestor.
      const recorded = run('record', '--scope', 'health', '--phase', 'probe', '--claim', 'artifact',
        '--kind', 'file', '--source', 'evidence.txt', '--criteria', 'contains profile proof',
        '--artifact', 'evidence.txt', '--verifier', 'regex_match:^profile proof', '--actor', 'probe');
      assert.equal(typeof recorded.id, 'string');
      assert.equal(recorded.status_at_record, 'pass');
      assert.ok(existsSync(join(cwd, '.wicked-vault')));
      const verified = run('verify', recorded.id);
      assert.equal(verified.id, recorded.id);
      assert.equal(verified.hash_ok, true);
      assert.equal(verified.rederived, true);
      assert.equal(verified.status, 'pass');
      console.log(`PASS record/verify with Crew profile ${JSON.stringify(profile)}`);
    } catch (err) {
      failures++;
      console.error(`FAIL profile ${JSON.stringify(profile)}: ${err.message}`);
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
process.exitCode = failures ? 1 : 0;
