# Updates

The game changes often and breaks tweaks, so the installed app updates itself from the GitHub
releases. It checks on start and every few hours and downloads in the background; unchanged
parts of the installer are taken from the previous one.

On Linux the app is an AppImage: it updates by replacing its own file, without a password, so
it has to live in a folder the user can write to. Packages (pacman, deb) would ask for a
password on every update.

It never restarts by itself, because someone may be in the middle of a hunt. The tab bar shows
a button, which asks first. Otherwise the update is installed when the app closes. Before that,
the same place says what the updater is doing (checking, downloading with its percent), so a
quiet tab bar means there's nothing new, not that nothing was looked for.

The installer isn't signed: the updater checks the checksum from the release, so whoever can
publish a release can run code on every user's computer. Only the maintainer may.
