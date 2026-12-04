/** The game's Phaser loop: only what we use. */
export interface GameLoop {
  /** The game's step, called on every frame it draws. */
  callback: (time: number, delta: number) => void;
  /** Frames per second; 0 is none. The game sets 60. */
  fpsLimit: number;
  setFPSLimit: (limit: number) => unknown;
}

/** The game's world scene (Phaser): only what we use. */
export interface GameScene {
  game: { loop: GameLoop };
}
