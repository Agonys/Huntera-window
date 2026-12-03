// Runs the app against the fake game and compares the result with golden.json.
//   node tests/smoke/run.mjs            compare
//   node tests/smoke/run.mjs --update   accept the current behaviour
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const goldenFile = join(here, 'golden.json');
const electron = createRequire(import.meta.url)('electron');
const work = mkdtempSync(join(tmpdir(), 'huntera-smoke-'));
const output = join(work, 'result.json');

const electronArgs = [join(here, 'boot.cjs'), `--user-data-dir=${join(work, 'data')}`, '--ozone-platform=x11'];
const useXvfb = process.platform === 'linux';
const { status, stdout, stderr } = useXvfb
  ? spawnSync('xvfb-run', ['-a', '-s', '-screen 0 1920x1080x24', electron, ...electronArgs], { env: { ...process.env, SMOKE_OUTPUT: output }, encoding: 'utf8', timeout: 120_000 })
  : spawnSync(electron, electronArgs, { env: { ...process.env, SMOKE_OUTPUT: output }, encoding: 'utf8', timeout: 120_000 });

if (status !== 0 || !existsSync(output)) {
  console.error(stdout, stderr);
  console.error(`smoke test did not finish (exit ${status})`);
  process.exit(1);
}

const normalize = (text) => text
  .replace(/\d{2}:\d{2}:\d{2}/g, 'HH:MM:SS')
  .replace(/\d{4}-\d{2}-\d{2}/g, 'YYYY-MM-DD')
  .replace(/blob:https:[^"\\)&]+/g, 'blob:URL');
const result = JSON.parse(normalize(readFileSync(output, 'utf8')));
rmSync(work, { recursive: true, force: true });

if (process.argv.includes('--update')) {
  writeFileSync(goldenFile, `${JSON.stringify(result, null, 2)}\n`);
  console.log('golden.json updated');
  process.exit(0);
}

// Attribute order and empty classes don't matter.
const tidyTag = (tag) => {
  const [, name, attributes] = tag.match(/^<([\w-]+)([^]*?)>$/);
  const list = [...attributes.matchAll(/([\w-]+)="([^"]*)"/g)]
    .map(([, key, value]) => [key, key === 'class' ? value.trim() : value])
    .filter(([key, value]) => key !== 'class' || value)
    .map(([key, value]) => ` ${key}="${value}"`);
  return `<${name}${list.sort().join('')}>`;
};
const tidy = (value) => (typeof value === 'string' ? value.replace(/<[\w-]+(?:\s+[\w-]+="[^"]*")+>/g, tidyTag) : value);

const golden = JSON.parse(readFileSync(goldenFile, 'utf8'));
const flatten = (value, prefix = '', out = {}) => {
  if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) flatten(child, `${prefix}/${key}`, out);
  else out[prefix] = tidy(value);
  return out;
};
const before = flatten(golden);
const after = flatten(result);
const changed = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((key) => before[key] !== after[key]);

for (const key of changed) console.error(`\n${key}\n  expected ${before[key]}\n  received ${after[key]}`);
console.log(changed.length ? `\nsmoke test: ${changed.length} differences` : `smoke test passed (${Object.keys(after).length} checks)`);
process.exit(changed.length ? 1 : 0);
