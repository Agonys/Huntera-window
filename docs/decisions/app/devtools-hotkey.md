# DevTools hotkey

DevTools take the keyboard when they open, so the app's hotkeys don't reach the view behind them.
They get their own handler for Ctrl+Shift+F12, which closes them. The other hotkeys stay with
DevTools, which use some of them (Ctrl+0, Ctrl+`).

It listens to `input-event`: DevTools don't emit `before-input-event`. They are closed after the event, not during it,
because closing destroys the page that is still handling the key.
