import type { Character } from './character';
import type { AppSettings, GameViewSettings, Grid } from './settings';
import type { DropAlert, ReportedDrop, StoredDrop } from './drop';
import type { LootPreset, NewLootPreset } from './lootPreset';
import type { WindowSpot, WindowSpots } from './windowSpot';

/** The view in front: the overview, the Live tab, or a slot's index. */
export type FocusedView = 'overview' | 'live' | number;

export type ModalName = 'settings' | 'help' | 'exit' | 'whats-new';

/** How the last check ended, when nothing was found. */
export type UpdateResult = 'up-to-date' | 'failed';

/** What the updater is doing before a version is ready. */
export type UpdateActivity =
  { kind: 'checking' } | { kind: 'downloading'; version: string; percent: number };

export interface TileSize {
  width: number;
  height: number;
}

export interface OverlayState {
  focusedView: FocusedView;
  slots: { index: number; title: string }[];
  grid: Grid;
  tile: TileSize;
  settings: AppSettings;
  modal: ModalName | null;
  isOverviewLoading: boolean;
  openingSlot: number | null;
  /** A downloaded version, waiting for a restart. */
  updateVersion: string | null;
  /** null while it waits for the next check, and when running from source. */
  updateActivity: UpdateActivity | null;
  updateResult: UpdateResult | null;
  appVersion: string;
  /** Installed, so it updates itself; running from source doesn't. */
  isInstalled: boolean;
}

export interface LiveUpdate {
  /** The whole history instead of what is new. */
  full: boolean;
  drops: StoredDrop[];
  oldestDropId: number;
  newIconIds: number[];
  characters: (Character | null)[];
}

/** `window.hunteraMultiview` in the game views. */
export interface GameBridge {
  character: (character: Character | null) => void;
  drop: (drop: ReportedDrop) => void;
  needsIcon: (itemId: number) => Promise<boolean>;
  icon: (itemId: number, dataUrl: string) => void;
  /** Now, and again on every change. */
  onSettings: (listener: (settings: GameViewSettings) => void) => void;
  /** Now, and again whenever any view saves or deletes one. */
  onLootPresets: (listener: (presets: LootPreset[]) => void) => void;
  /** false when main refused it. */
  saveLootPreset: (preset: NewLootPreset) => Promise<boolean>;
  deleteLootPreset: (id: string) => void;
  /** Now, and again whenever any view saves one. */
  onWindowSpots: (listener: (spots: WindowSpots) => void) => void;
  saveWindowSpot: (name: string, spot: WindowSpot) => void;
}

/** `window.live` in the Live tab. */
export interface LiveBridge {
  onUpdate: (listener: (update: LiveUpdate) => void) => void;
  onCharacters: (listener: (characters: (Character | null)[]) => void) => void;
}

/** `window.multiview` in the overlay. */
export interface OverlayBridge {
  focusSlot: (slotIndex: number) => void;
  showLive: () => void;
  showOverview: () => void;
  openModal: (name: ModalName) => void;
  closeModal: () => void;
  changeSettings: (change: Partial<AppSettings>) => void;
  swapPlaces: (first: number, second: number) => void;
  showAccountMenu: (place: number) => void;
  installUpdate: () => void;
  checkForUpdates: () => void;
  quitApp: () => void;
  onAlert: (listener: (alert: DropAlert) => void) => void;
  onState: (listener: (state: OverlayState) => void) => void;
}
