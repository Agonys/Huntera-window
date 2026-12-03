# Session log

`logs/recent.log` holds the current session and is cleared on the next start. Every line is
written at once, so what happened before a crash is in the file.

- **Contents:** the app's own log, our console messages from the game views, and the warnings
  and errors of every page (uncaught errors are console errors too). The app reads them from
  the console, so nothing new is exposed to the game page. That is why the tweaks' logger turns
  everything into text first: an object would arrive as `[object Object]`.
- **Place:** `logs/` in the project folder. In the data folder for a packaged app, which can't
  write to its own folder, and for test copies (`--user-data-dir`), so a test never clears the
  real log.
- **Size:** over 5 MB the oldest half goes.
- **Privacy:** it never leaves the computer, git ignores it, only you can read the files, and
  URL parameters are removed because they can hold login tokens. Read it before sharing it.
- A second launch of the app must not clear the log, so it opens after the single-instance check.
