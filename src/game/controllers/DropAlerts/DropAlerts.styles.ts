interface DropAlertsStyleNames {
  stackClass: string;
  defaultColor: string;
  exitMs: number;
}

export function getDropAlertsStyles({
  stackClass,
  defaultColor,
  exitMs,
}: DropAlertsStyleNames): string {
  return `
    .${stackClass} {
      position: fixed;
      left: 50%;
      top: var(--tm-drop-top, 64px);
      z-index: 100000;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transform: translateX(-50%);
      pointer-events: none;
    }
    .tm-drop {
      --accent: ${defaultColor};
      position: relative;
      isolation: isolate;
      width: 320px;
      max-width: calc(100vw - 16px);
      overflow: hidden;
      box-sizing: border-box;
      border: 1px solid color-mix(in srgb, var(--accent) 47%, transparent);
      border-top-color: color-mix(in srgb, var(--accent) 70%, white 10%);
      border-radius: 8px;
      background:
        radial-gradient(ellipse at 18% 70%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 64%),
        linear-gradient(115deg, #202133f5, #141a28fa 75%);
      box-shadow: 0 14px 45px #0008, 0 0 28px color-mix(in srgb, var(--accent) 10%, transparent), inset 0 1px #ffffff0a;
      color: #e5e9f5;
      font: 14px/1.5 system-ui, sans-serif;
      pointer-events: auto;
      animation: tm-drop-arrive .6s cubic-bezier(.16, 1, .3, 1) both;
    }
    .tm-drop * { box-sizing: border-box; }
    .tm-drop::before {
      content: "";
      position: absolute;
      left: 18%;
      top: 0;
      width: 50%;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--accent), #81e3e7, transparent);
      box-shadow: 0 0 12px var(--accent);
    }
    .tm-drop.departing { animation: tm-drop-depart ${exitMs}ms ease-out both; }
    .tm-drop-scan {
      position: absolute;
      z-index: 2;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(110deg, transparent 30%, #ffffff10 47%, #cafbff19 50%, transparent 65%);
      transform: translate(-120%);
      animation: tm-drop-scan 1.25s .15s ease-out both;
    }
    .tm-drop-head {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 24px;
      padding: 3px 8px 3px 12px;
      border-bottom: 1px solid #a79bcc16;
      color: #a7afc6;
      font: 7px/1.4 ui-monospace, monospace;
      letter-spacing: .12em;
    }
    .tm-drop-signal { display: flex; gap: 2px; align-items: end; height: 9px; }
    .tm-drop-signal i { width: 2px; height: 4px; background: #83ddd9; }
    .tm-drop-signal i:nth-child(2) { height: 6px; }
    .tm-drop-signal i:nth-child(3) { height: 9px; }
    .tm-drop-tag {
      margin-left: auto;
      padding: 1px 5px;
      border: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
      border-radius: 3px;
      background: color-mix(in srgb, var(--accent) 5%, transparent);
      color: color-mix(in srgb, var(--accent) 75%, white);
      font-size: 7px;
      letter-spacing: .07em;
      white-space: nowrap;
    }
    .tm-drop-dismiss {
      display: grid;
      place-items: center;
      width: 20px;
      height: 20px;
      margin: -2px -3px -2px 0;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: #aeb4c8;
      font: 16px/1 system-ui;
      cursor: pointer;
    }
    .tm-drop-dismiss:hover { color: #fff; background: #ffffff12; }
    .tm-drop-body { display: flex; align-items: center; gap: 10px; padding: 7px 12px; }
    .tm-drop-item {
      position: relative;
      flex: 0 0 46px;
      height: 46px;
      display: grid;
      place-items: center;
      background: radial-gradient(ellipse, color-mix(in srgb, var(--accent) 24%, transparent), transparent 72%);
      animation: tm-drop-item .65s .12s both;
    }
    .tm-drop-orbit {
      position: absolute;
      inset: 4px;
      border: 1px solid color-mix(in srgb, var(--accent) 23%, transparent);
      border-radius: 8px;
      transform: rotate(45deg);
    }
    .tm-drop-corners {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(#7ee1df, #7ee1df) top left / 7px 1px,
        linear-gradient(#7ee1df, #7ee1df) top left / 1px 7px,
        linear-gradient(var(--accent), var(--accent)) bottom right / 7px 1px,
        linear-gradient(var(--accent), var(--accent)) bottom right / 1px 7px;
      background-repeat: no-repeat;
      opacity: .7;
    }
    .tm-drop-item canvas {
      position: relative;
      width: 32px;
      height: 32px;
      image-rendering: pixelated;
      filter: drop-shadow(0 3px 7px #0a081ccc);
    }
    .tm-drop-qty {
      position: absolute;
      right: 0;
      bottom: 0;
      padding: 0 3px;
      border: 1px solid #746084;
      border-radius: 3px;
      background: #1a1727;
      color: #e4d9f1;
      font: 8px ui-monospace, monospace;
    }
    .tm-drop-info { min-width: 0; }
    .tm-drop-info p { margin: 0; color: #aab1c7; font-size: 10px; overflow-wrap: anywhere; }
    .tm-drop-info p strong { color: #e0e5f3; font-weight: 600; }
    .tm-drop-info h2 {
      margin: 0 0 1px;
      color: color-mix(in srgb, var(--accent) 70%, white);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.15;
      letter-spacing: -.025em;
      text-transform: capitalize;
      overflow-wrap: anywhere;
      text-shadow: 0 0 22px color-mix(in srgb, var(--accent) 15%, transparent);
    }
    .tm-drop-info .tm-drop-value { font-size: 9px; color: #a1acc0; }
    .tm-drop-info .tm-drop-value span { margin-right: 3px; color: #75c6cf; font-size: 11px; }
    .tm-drop-life { height: 2px; background: color-mix(in srgb, var(--accent) 11%, transparent); }
    .tm-drop-life span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, var(--accent), #83e1df);
      transform-origin: left;
      animation: tm-drop-life var(--tm-drop-duration) linear forwards;
    }
    .tm-drop:hover .tm-drop-life span { animation-play-state: paused; }
    @keyframes tm-drop-arrive { 0% { opacity: 0; transform: translateY(-12px) scale(.97); } to { opacity: 1; transform: none; } }
    @keyframes tm-drop-depart { 0% { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(-8px); } }
    @keyframes tm-drop-scan { to { transform: translate(120%); } }
    @keyframes tm-drop-item { 0% { opacity: 0; transform: scale(.82); } to { opacity: 1; transform: none; } }
    @keyframes tm-drop-life { from { transform: scaleX(1); } to { transform: scaleX(0); } }
    @media (prefers-reduced-motion: reduce) {
      .tm-drop, .tm-drop-item, .tm-drop-scan { animation: none !important; }
      .tm-drop-scan { display: none; }
    }
  `;
}
