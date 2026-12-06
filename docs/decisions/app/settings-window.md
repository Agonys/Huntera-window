# Settings window

Settings has a side menu with pages (General, Game views, About). Each page has headed
sections, and each section is a card of rows: what the setting is on the left, its control on
the right. On/off settings are switches (`ToggleSetting`, `role="switch"`); settings with a few
values are buttons side by side (`ChoiceSetting`), Layout keeps its little grid previews.

- **Pages instead of one long list:** the list kept growing (layout, overview, game views,
  updates), and the window had to scroll to reach the version. Each page now fits.
- **The open page is kept** while the app runs, so reopening Settings shows where you were.
  Every page is built once and only hidden, so a state update never rebuilds what has focus.
- **A switch is greyed and can't be used** while the setting it depends on is off (Hold Alt to
  arrange needs Interactive mode). It keeps its own value, which counts again once the other is on.
- **Icons:** Lucide line icons copied into `settingsIcons.ts`, with their ISC licence; the build
  keeps such `/*! */` comments (`legalComments: 'eof'`).
