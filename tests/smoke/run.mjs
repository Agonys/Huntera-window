// Runs the app against the fake game and compares the result with golden.json.
//   node tests/smoke/run.mjs            compare
//   node tests/smoke/run.mjs --update   accept the current behaviour
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import compare from './compare.cjs';

const { normalize, flatten, getChangedKeys } = compare;
const isUpdate = process.argv.includes('--update');
const startedAt = Date.now();
const here = dirname(fileURLToPath(import.meta.url));
const goldenFile = join(here, 'golden.json');
const electron = createRequire(import.meta.url)('electron');
const work = mkdtempSync(join(tmpdir(), 'huntera-smoke-'));
const output = join(work, 'result.json');

const electronArgs = [join(here, 'boot.cjs'), `--user-data-dir=${join(work, 'data')}`, '--ozone-platform=x11'];
// Without it every step waits its full time.
const env = { ...process.env, SMOKE_OUTPUT: output, SMOKE_GOLDEN: isUpdate ? '' : goldenFile };
const useXvfb = process.platform === 'linux';
const { status, stdout, stderr } = useXvfb
  ? spawnSync('xvfb-run', ['-a', '-s', '-screen 0 1920x1080x24', electron, ...electronArgs], { env, encoding: 'utf8', timeout: 120_000 })
  : spawnSync(electron, electronArgs, { env, encoding: 'utf8', timeout: 120_000 });

if (status !== 0 || !existsSync(output)) {
  console.error(stdout, stderr);
  console.error(`smoke test did not finish (exit ${status})`);
  process.exit(1);
}

const result = JSON.parse(normalize(readFileSync(output, 'utf8')));
rmSync(work, { recursive: true, force: true });

if (isUpdate) {
  writeFileSync(goldenFile, `${JSON.stringify(result, null, 2)}\n`);
  console.log('golden.json updated');
  process.exit(0);
}

const golden = JSON.parse(readFileSync(goldenFile, 'utf8'));
const before = flatten(golden);
const after = flatten(result);
const changed = getChangedKeys(before, after);

for (const key of changed) console.error(`\n${key}\n  expected ${before[key]}\n  received ${after[key]}`);
const seconds = Math.round((Date.now() - startedAt) / 1000);
console.log(changed.length ? `\nsmoke test: ${changed.length} differences` : `smoke test passed (${Object.keys(after).length} checks, ${seconds} s)`);
process.exit(changed.length ? 1 : 0);
