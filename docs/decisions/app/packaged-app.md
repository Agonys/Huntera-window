# Packaged app

The views hold logged-in accounts, so the installed app has no debugging port, and Electron's
fuses turn off what would let another program run code in it (`ELECTRON_RUN_AS_NODE`,
`NODE_OPTIONS`, `--inspect`, a changed `app.asar`). Running from source keeps the debugging port.

The package name and the data folder stay the same as when running from source
(see [Data folder](data-folder.md)). Uninstalling keeps the data folder, with the logins.
