# Changelog

`src/config/changelog.mts` is the one changelog: the app's What's new window shows it, and
`pnpm release` writes the GitHub release text from it (`scripts/releaseNotes.mts`). It is written
for players, not from the commits: a change says what it does and, step by step, how to get to it
(which button, where it is, what it says). Commit subjects can't do that.

- **In the app, not fetched.** It works offline, and a player who skipped releases sees all of
  them. electron-updater's release notes are only there for the download and gone after the
  restart.
- **Opens once after an update.** The version that ran last is in `last-version.txt` in the data
  folder; a start with a newer version opens What's new. Settings → What's new opens it again.
- **A new install shows nothing.** "New" means there is no `settings.json` yet: it is written as
  soon as a character logs in, so anyone who played has one.
- **Updating from a version without the changelog** (no `last-version.txt`, but settings) shows
  only the newest release: older ones would be news about things the player already has.
- **One section per release.** The version names the next release; changes before it is
  published add to its section instead of bumping again. A unit test checks the newest section is
  the version in `package.json`.
- **`.mts`**, like `compareVersions.mts`, so that Node runs the release script with them: the
  package is CommonJS, and Node loads a `.ts` file as CommonJS.
