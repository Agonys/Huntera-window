import type { Release } from '../shared/types/changelog';

/**
 * What changed in each release, newest first, for players. The app shows it after an update,
 * and the GitHub release gets the same text.
 * @see docs/decisions/app/changelog.md
 */
export const CHANGELOG: Release[] = [
  {
    version: '1.11.0',
    changes: [
      {
        kind: 'new',
        title: 'Lighting off',
        text: 'Turn off the darkness below ground and in caves, in every game window at once: the map is then fully lit everywhere, and the light of characters, torches and spells is gone too. It also saves some work for the graphics card when many spells go off.',
        steps: ['Settings (⚙ at the right end of the tab bar) → Game views → Map → Lighting.'],
      },
    ],
  },
  {
    version: '1.10.0',
    changes: [
      {
        kind: 'new',
        title: 'Battle list',
        text: 'A small window with the monsters on your screen, most health first: each with its name, health in percent and a health bar. Monsters leave the list when they die or go out of sight. Point at one to see about how many hit points it has left.',
        steps: [
          'In the game’s top bar, click Battle list (the icon with bars, left of Loot presets). Click it again or × to close it.',
          'Drag the window by its title; it snaps to the edges of the map and to other windows, like the game’s own.',
        ],
      },
      {
        kind: 'improved',
        title: 'Windows snap to edges',
        text: 'Loot presets and the price highlights window (◈) now snap to the edges of the map and to other windows when you drag them close, like the game’s own windows.',
        steps: ['Drag one of them by its title near an edge or another window.'],
      },
      {
        kind: 'fixed',
        title: 'Inventory keeps its corner',
        text: 'The inventory now stays in the same corner when a game window changes size. Before, a spot near the right edge of a small window ended up in the middle of a full-size one. Every remembered window also keeps its distance from the edges now: one right under the top bar stays right under it in a bigger window.',
        steps: [
          'Move the inventory, or a window such as Party, by its title bar once; from then on it keeps its place at any size.',
          'It follows Settings (⚙ in the top bar) → Game views → Remember window positions.',
        ],
      },
    ],
  },
  {
    version: '1.9.1',
    changes: [
      {
        kind: 'fixed',
        title: 'Windows open where you left them',
        text: 'Party, Blessings, Quick sell, Hunt report, Minimap and other game windows that always opened in the same place now open where you last moved them, in every game window. They keep their corner when a window changes size, for example between the overview and full size.',
        steps: [
          'Move a window such as Party by its title bar; it opens there next time.',
          'To turn it off, open Settings (⚙ in the top bar) → Game views and switch off Remember window positions.',
        ],
      },
    ],
  },
  {
    version: '1.9.0',
    changes: [
      {
        kind: 'new',
        title: 'Hold Alt to arrange',
        text: 'With Interactive mode on, hold Alt in the overview to drag windows to other places or click one to open it full size. Let go of Alt to play them in place again.',
        steps: [
          'Open Settings (⚙ in the top bar). On the General page, under Overview, switch on Interactive mode and then Hold Alt to arrange.',
          'In the overview, hold Alt and drag a window onto another to swap them.',
        ],
      },
      {
        kind: 'improved',
        title: 'New settings window',
        text: 'Settings has a menu on the left with three pages: General, Game views and About. Each setting has a short description, and on/off settings are switches.',
        steps: ['Open Settings (⚙ in the top bar) and pick a page on the left.'],
      },
    ],
  },
  {
    version: '1.8.0',
    changes: [
      {
        kind: 'new',
        title: 'Simple icons',
        text: 'Plain line icons for the buttons in the game’s top bar, in place of the pictures. Off unless you switch it on, and set for each account.',
        steps: [
          'In the game, open Options (top right) and go to the Tweaks tab.',
          'Under Top bar icons, switch on Simple icons. Switch it off to get the game’s pictures back.',
        ],
      },
    ],
  },
  {
    version: '1.7.0',
    changes: [
      {
        kind: 'new',
        title: 'Interactive mode',
        text: 'Play every window right in the overview, without opening it full size. The keyboard goes to the window under the mouse.',
        steps: [
          'Open Settings (⚙ in the top bar) and set Interactive mode to On.',
          'Go to the overview (Overview in the top bar, or Ctrl+0) and move the mouse over a window to play it.',
          'To open a window full size, click its tab in the top bar or press Ctrl+1 to Ctrl+4. With Interactive mode off, a click on a window opens it again.',
        ],
      },
      {
        kind: 'new',
        title: 'Check for updates',
        text: 'Look for a new version whenever you like, instead of waiting for the next automatic check. One that is found downloads by itself.',
        steps: [
          'Open Settings (⚙ in the top bar) and click Check for updates at the bottom, next to What’s new.',
          'While it checks and downloads, the button shows how far it is. When it says Restart, click it to install the new version, or keep playing: it installs when you close the app.',
        ],
      },
      {
        kind: 'improved',
        title: 'Shorter names',
        text: 'The tabs and the names on the windows show just the character’s name, without “Huntera”.',
      },
    ],
  },
  {
    version: '1.6.1',
    changes: [
      {
        kind: 'improved',
        title: 'Better view switching',
        text: 'Switching between full-screen views no longer flickers, and going to and from the overview is much smoother.',
        steps: [
          'Click a character’s tab in the top bar, or press Ctrl+1 to Ctrl+4.',
          'Click Overview in the top bar, or press Ctrl+0, to see all windows again. Click a tile to play that character.',
        ],
      },
    ],
  },
  {
    version: '1.6.0',
    changes: [
      {
        kind: 'new',
        title: 'Loot presets',
        text: 'Set up the loot of a hunt once and copy it to your other characters: what to pick up, and whether each item is sold, sent to the depot or to the guild.',
        steps: [
          'Open Hunt in the top bar and click a hunt. In Prepare your hunt, set up Possible loot the way you want it.',
          'Click Save rules, next to Export and Import above the loot list. The preset is saved under that hunt and character, for every window.',
          'Switch to another character and click Loot presets in the top bar, left of Character.',
          'Click a preset to see its items and their rules, then click Apply. That character now loots those items the same way.',
        ],
      },
      {
        kind: 'new',
        title: 'What’s new',
        text: 'This window. It opens once after each update and lists what changed.',
        steps: ['To read it again, open Settings (⚙ in the top bar) and click What’s new.'],
      },
      {
        kind: 'improved',
        title: 'About half the memory',
        text: 'With four windows open the app takes about half the memory it did before.',
      },
      {
        kind: 'improved',
        title: 'No spellcheck',
        text: 'The chat and the game’s text fields no longer underline words in red.',
      },
      {
        kind: 'improved',
        title: 'Update status in the top bar',
        text: 'The top bar says when the app is checking for an update and how far a download is.',
      },
    ],
  },
];
