/** @type {import('electron-builder').Configuration} */
export default {
  appId: 'io.github.agonys.huntera-multiview',
  productName: 'Huntera Multiview',
  directories: { output: 'release', buildResources: 'build' },
  files: ['dist/**', 'package.json', '!node_modules/**'],
  electronLanguages: ['en-US', 'pt-BR'],

  win: { target: [{ target: 'nsis', arch: ['x64'] }], icon: 'build/icon.png' },

  nsis: {
    artifactName: 'Huntera-Multiview-Setup-${version}.${ext}',
    oneClick: true,
    perMachine: false,
    // The data folder has the logins.
    deleteAppDataOnUninstall: false,
  },

  // See docs/decisions/app/packaged-app.md
  electronFuses: {
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    enableNodeCliInspectArguments: false,
    enableEmbeddedAsarIntegrityValidation: true,
    onlyLoadAppFromAsar: true,
  },

  publish: { provider: 'github', owner: 'Agonys', repo: 'Huntera-window' },
};
