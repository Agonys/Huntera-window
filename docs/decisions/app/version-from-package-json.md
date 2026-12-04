# Version from package.json

The settings window shows the version from `package.json`, bundled in at build time.
`app.getVersion()` gives Electron's own version when the app isn't started from its folder
(the smoke test starts `boot.cjs`), so it can't be trusted there.

The smoke test turns `Version 1.2.3` into `Version X.Y.Z`: every change bumps the version, and
`golden.json` shouldn't change with it.
