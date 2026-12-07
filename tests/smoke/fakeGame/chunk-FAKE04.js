// Stands in for the game's world scene (Phaser): the method names the tweaks look for.
const loop = {
  fpsLimit: 60,
  callback() {},
  setFPSLimit(limit) {
    this.fpsLimit = limit;
    return this;
  },
};

export class WorldScene {
  constructor() {
    this.game = { loop };
    this.texts = [];
    this.devVisualFeatures = Object.freeze({ sfx: true, lighting: true });
  }
  tick() {}
  showSayById(id, kind, text) { this.texts.push(text); }
  queueMergedFloat(view, key, value) { this.texts.push(`+${value}`); }
  showFloatingText(id, x, y, text) { this.texts.push(text); }
}

const scene = new WorldScene();

// The game's loop: a step of the scene on every frame.
setInterval(() => {
  scene.tick();
  loop.callback(performance.now(), 100);
}, 100);

window.fakeScene = scene;
