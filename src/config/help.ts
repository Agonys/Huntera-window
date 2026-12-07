interface Hotkey {
  keys: string[];
  action: string;
}

interface HelpSection {
  title: string;
  notes: string[];
}

export const HOTKEYS: Hotkey[] = [
  { keys: ['Ctrl+1', 'Ctrl+2', 'Ctrl+3', 'Ctrl+4'], action: 'Open that window' },
  { keys: ['Ctrl+5'], action: 'Open Live' },
  { keys: ['Ctrl+0', 'Ctrl+`'], action: 'Back to the overview' },
  {
    keys: ['Esc'],
    action: 'Close this help, the settings, What’s new or the question before closing the app',
  },
];

export const HELP_SECTIONS: HelpSection[] = [
  {
    title: 'Overview',
    notes: [
      'Click a window to play it. That click never reaches the game.',
      'Drag a window onto another one to swap their places. Nothing reloads, and the tabs and hotkeys follow.',
    ],
  },
  {
    title: 'Interactive mode (⚙)',
    notes: [
      'On: play every window right in the overview. The mouse and the keyboard go to the window under the mouse.',
      'Open a window full size with its tab or Ctrl+1 to Ctrl+4. Change accounts by right-clicking a tab.',
      'Off: a click on a window opens it full size, and you can drag windows to swap them.',
      'With Hold Alt to arrange switched on as well, hold Alt in the overview to drag or open windows as if it were off.',
    ],
  },
  {
    title: 'Accounts',
    notes: [
      'There are four accounts, each with its own login. Log in once in each; the app remembers it.',
      'To choose the account of a place, click the name on a window in the overview, or the ▾ next to a tab (shown in 1 × 1 and 2 × 1). Right-clicking a window or a tab works too.',
      'The list shows who is in game, logged in or not logged in. “Logged in” can be out of date if the game ended the session.',
      'Choosing an account that is already open swaps the two places. Otherwise it opens here and the previous one closes.',
    ],
  },
  {
    title: 'Layout (⚙)',
    notes: [
      'Choose 1 × 1, 2 × 1 or 2 × 2: how many game windows are open.',
      'A smaller layout closes the windows that do not fit. It asks first if a character is in game, and the logins are kept.',
      'With 1 × 1 there is no overview.',
    ],
  },
  {
    title: 'Game windows (⚙)',
    notes: [
      'Floating texts: damage, healing and experience numbers, spell words and speech over the map. The chat still shows everything.',
      'A hidden or covered window skips them anyway, so it doesn’t show hundreds at once when you come back.',
      'Lighting: the darkness below ground and in caves, with the light of characters, torches and spells. Off, the map is fully lit everywhere.',
      'Frame rate: how often every window draws. The game draws 60 times a second; 30, 20 or 15 saves CPU, GPU and memory, most of all in the overview.',
      'The frame rate counter shows the frames per second in the bottom left corner of every window.',
      'Remember window positions: Inventory, Party, Blessings, Quick sell, Hunt report, Minimap and other windows open where you last moved them, at any view size.',
    ],
  },
  {
    title: 'Live',
    notes: [
      'Every open character: health, mana, stamina, hunt, experience and gold, and a list of what they drop.',
      'The list keeps the last 1000 drops and starts empty every time you open the app.',
      '~ marks an estimate, used when the game does not show the exact number.',
    ],
  },
  {
    title: 'Valuable drops',
    notes: [
      'While you play one window, valuable drops of every open character show in the top bar.',
      'What counts as valuable, and the item colours, are set with ◈ on the game’s Inventory window. Each account has its own settings.',
    ],
  },
  {
    title: 'In the game',
    notes: [
      'Options → Tweaks holds the settings of the added features.',
      'Middle-click an inventory item to switch its Dispatch between Sell and Don’t dispatch.',
      'Double-click the header of Chat, Hunt Analyzer, Session Loot or Twitch to collapse it, or use its ▁ button.',
      '▥ shows the last hunt in three columns.',
      'Options → Tweaks → Simple icons swaps the pictures in the top bar for plain line icons.',
      'Battle list in the top bar opens a list of the monsters on screen, most health first. Point at one for its hit points.',
      'Save rules (Hunt → Prepare your hunt → Possible loot) keeps that loot list for every window. Loot presets in the top bar lists them: click one to see its items, Apply sets them on the character in front.',
    ],
  },
  {
    title: 'Good to know',
    notes: [
      'Only the window in front plays sound; the overview is silent. The others keep running.',
      'The app never plays for you and sends nothing to a window you are not looking at.',
      'Links such as Discord open in your browser.',
      'The installed app downloads updates by itself. They are installed when you click Restart in the top bar or close the app.',
      'To look for one now, click Check for updates in Settings (⚙) → About.',
      'After an update, What’s new lists what changed. Settings (⚙) → About → What’s new opens it again.',
      'This is an unofficial tool, not connected to Huntera.',
    ],
  },
];
