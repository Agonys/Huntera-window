// Bundles src/main.js (+ everything it imports) into one userscript.
//
//   pnpm build        -> dist/huntera.user.js         (self-contained, installable as-is)
//                        dist/huntera.loader.user.js  (install once; @requires the bundle from disk)
//   pnpm dev          -> same, rebuilding on every change in src/
import * as esbuild from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const watch = process.argv.includes('--watch');

const outFile = join(root, 'dist', 'huntera.user.js');
const loaderFile = join(root, 'dist', 'huntera.loader.user.js');

const meta = {
  name: 'Huntera Tweaks',
  namespace: 'huntera-tweaks',
  version: pkg.version,
  description:
    'UI tweaks for huntera.com.br: collapsible windows, middle-click dispatch, shop Sell all, ' +
    'Twitch blocker, Adventures scroll memory, NPC Shop + Auction buttons, hunt loot list, ' +
    'Last hunt columns + tiles, inventory price highlights, valuable drop alerts, bigger trade window.',
  match: 'https://huntera.com.br/*',
  'run-at': 'document-idle',
  grant: 'none',
};

function header(extra = {}) {
  const entries = Object.entries({ ...meta, ...extra });
  const width = Math.max(...entries.map(([k]) => k.length)) + 1;
  const lines = entries.flatMap(([k, v]) => [v].flat().map((val) => `// @${k.padEnd(width)} ${val}`));
  return ['// ==UserScript==', ...lines, '// ==/UserScript=='].join('\n');
}

function writeLoader() {
  const loader = `${header({
    name: `${meta.name} (dev loader)`,
    description: `Loads ${outFile} from disk on every page load.`,
    require: pathToFileURL(outFile).href,
  })}

// Install THIS file in Tampermonkey once. It loads the bundle from disk, so
// \`pnpm build\` / \`pnpm dev\` + a page reload is all that's needed afterwards.
// Needs: browser extension details for Tampermonkey -> "Allow access to file URLs".
`;
  writeFileSync(loaderFile, loader);
}

const options = {
  entryPoints: [join(root, 'src', 'main.js')],
  outfile: outFile,
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  charset: 'utf8',
  legalComments: 'none',
  banner: { js: `${header()}\n` },
  logLevel: 'info',
  plugins: [
    {
      name: 'report',
      setup(build) {
        build.onEnd((result) => {
          if (!result.errors.length) console.log(`[${new Date().toLocaleTimeString()}] built ${outFile}`);
        });
      },
    },
  ],
};

mkdirSync(join(root, 'dist'), { recursive: true });
writeLoader();

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('watching src/ for changes…');
} else {
  await esbuild.build(options);
}
