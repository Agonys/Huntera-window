// Bundles src/game/main.js (+ everything it imports) into dist/tweaks.js, the
// script src/preload/game.js runs in every game view.
//
//   pnpm build   once
//   pnpm dev     rebuild on every change in src/game/ (then reload the view)
import * as esbuild from 'esbuild';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const outfile = join(root, 'dist', 'tweaks.js');

const options = {
  entryPoints: [join(root, 'src', 'game', 'main.js')],
  outfile,
  bundle: true,
  format: 'iife',
  target: 'chrome120',
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'info',
  plugins: [
    {
      name: 'report',
      setup(build) {
        build.onEnd((result) => {
          if (!result.errors.length) console.log(`[${new Date().toLocaleTimeString()}] built ${outfile}`);
        });
      },
    },
  ],
};

if (process.argv.includes('--watch')) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('watching src/game/ for changes…');
} else {
  await esbuild.build(options);
}
