import type { WebContentsView } from 'electron';
import { withTimeout } from '../../shared/utils';

const SIZE_TOLERANCE_PX = 2;

/**
 * Resolves when the page has its view's size and zoom and has drawn `frameCount` frames at it,
 * or after the timeout.
 */
export function waitForViewSize(
  view: WebContentsView,
  frameCount: number,
  timeoutMs: number,
): Promise<void> {
  const { width, height } = view.getBounds();
  const zoom = view.webContents.getZoomFactor();
  const expectedWidth = width / zoom;
  const expectedHeight = height / zoom;

  const script = `new Promise((resolve) => {
    let framesAtSize = 0;
    const isSized = () =>
      Math.abs(innerWidth - ${expectedWidth}) <= ${SIZE_TOLERANCE_PX} &&
      Math.abs(innerHeight - ${expectedHeight}) <= ${SIZE_TOLERANCE_PX};
    const onFrame = () => {
      framesAtSize = isSized() ? framesAtSize + 1 : 0;
      framesAtSize >= ${frameCount} ? resolve() : requestAnimationFrame(onFrame);
    };
    requestAnimationFrame(onFrame);
  })`;

  return withTimeout(view.webContents.executeJavaScript(script), timeoutMs);
}
