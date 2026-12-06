// Builds everything the app runs into dist/ (dist/tweaks.js is what runs in the game pages).
//
//   pnpm build   once
//   pnpm dev     rebuild on every change (reload the view for tweaks; restart for the rest)
import * as esbuild from 'esbuild';

const shared = {
  bundle: true,
  charset: 'utf8',
  // Keeps the licence of the Lucide icons (src/game/controllers/NavIcons/simpleNavIcons.ts,
  // src/views/overlay/settingsIcons.ts).
  legalComments: 'eof',
  logLevel: 'warning',
  outdir: 'dist',
  outbase: 'src',
};

const VIEWS = ['live', 'overlay'];
const PRELOADS = ['game', 'live', 'overlay'];

const targets = [
  {
    ...shared,
    entryPoints: ['src/app/main.ts', ...PRELOADS.map((name) => `src/preload/${name}.ts`)],
    platform: 'node',
    format: 'cjs',
    target: 'node24',
    external: ['electron'],
  },
  {
    ...shared,
    entryPoints: VIEWS.flatMap((name) =>
      ['ts', 'html', 'css'].map((type) => `src/views/${name}/${name}.${type}`),
    ),
    format: 'iife',
    target: 'chrome120',
    loader: { '.html': 'copy', '.css': 'copy' },
  },
  {
    ...shared,
    entryPoints: [{ in: 'src/game/main.ts', out: 'tweaks' }],
    format: 'iife',
    target: 'chrome120',
  },
];

if (process.argv.includes('--watch')) {
  const contexts = await Promise.all(targets.map((target) => esbuild.context(target)));

  await Promise.all(contexts.map((context) => context.watch()));
  console.log('watching src/ for changes…');
} else {
  await Promise.all(targets.map((target) => esbuild.build(target)));
  console.log('built dist/');
}
