import type { WebContents } from 'electron';
import { withTimeout } from '../../shared/utils';

/** Resolves after the page has drawn this many frames, or after the timeout. */
export function waitForFrames(
  webContents: WebContents,
  frameCount: number,
  timeoutMs: number,
): Promise<void> {
  const script = `new Promise((resolve) => {
    let framesLeft = ${frameCount};
    const onFrame = () => (--framesLeft <= 0 ? resolve() : requestAnimationFrame(onFrame));
    requestAnimationFrame(onFrame);
  })`;

  return withTimeout(webContents.executeJavaScript(script), timeoutMs);
}
