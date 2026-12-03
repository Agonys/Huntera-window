# Crash logs

A crash of the main process can't be handled from within: a native crash, a kill or a power
cut runs no code of ours. So it works the other way around. A session that is closed normally
ends with a "session ended" line. On start, a `recent.log` without it is renamed to
`crash-<time of its last line>.log` instead of being cleared. The last 10 are kept.

A session that goes on after a crash (a game view, the GPU process, an uncaught exception) ends
with another line, so its log is kept as well.

Uncaught exceptions are only watched (`uncaughtExceptionMonitor`), so Electron still shows its
error dialog. Memory dumps are left out on purpose: they can hold logins.

A crashed page is reported by Chromium only once its process is really gone. Where the system
writes core dumps (`systemd-coredump`), that can take a while: closing the app before that
counts as a normal end.
