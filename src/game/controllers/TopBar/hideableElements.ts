export interface HideableElement {
  key: string;
  selector: string;
  label: string;
  description: string;
}

export const HIDEABLE_ELEMENTS: HideableElement[] = [
  {
    key: 'logo',
    selector: 'app-game-shell > header > .header-brand',
    label: 'Huntera logo',
    description: 'The logo at the left end of the top bar.',
  },
  {
    key: 'coins',
    selector: '.header-purse > .header-coin-group',
    label: 'Huntera Coins',
    description: 'The premium coin counter and its "+" buy button.',
  },
  {
    key: 'discord',
    selector: '#nav-ticket',
    label: 'Discord button',
    description: '"Talk to us on Discord" in the right-hand nav.',
  },
  {
    key: 'twitch',
    selector: '#nav-twitch',
    label: 'Twitch button',
    description: 'Opens the Twitch player.',
  },
  {
    key: 'pip',
    selector: '#nav-pip',
    label: 'Float button',
    description: 'Float game window (picture-in-picture).',
  },
];
