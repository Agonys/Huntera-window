interface FrameRateStyleOptions {
  counterClass: string;
}

export function getFrameRateStyles({ counterClass }: FrameRateStyleOptions): string {
  return `
    .${counterClass} {
      position: fixed;
      left: 6px;
      bottom: 6px;
      z-index: 2147483647;
      padding: 3px 6px;
      border-radius: 4px;
      background: rgb(0 0 0 / 60%);
      color: #9ece6a;
      font: 600 12px/1 ui-monospace, monospace;
      pointer-events: none;
    }
  `;
}
