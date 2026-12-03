import { MULTIVIEW_FEED } from '../../../config/game';
import { createNode } from '../../../shared/dom';
import { game } from '../../services';

const { ICON_SIZE_PX, ICON_TIMEOUT_MS, ICON_POLL_MS } = MULTIVIEW_FEED;

function createIconCanvas(): HTMLCanvasElement {
  const canvas = createNode('canvas');

  canvas.width = ICON_SIZE_PX;
  canvas.height = ICON_SIZE_PX;

  return canvas;
}

function getBackgroundUrl({ style }: HTMLElement): string | null {
  return style.backgroundImage.match(/^url\("?(.+?)"?\)$/)?.[1] ?? null;
}

/** @see docs/decisions/tweaks/item-icons.md */
async function getSpriteUrl(itemId: number): Promise<string | null> {
  const canvas = createIconCanvas();
  const giveUpAt = Date.now() + ICON_TIMEOUT_MS;
  let isMissing = false;

  const stopDrawing = game.drawItemIcon(itemId, canvas, 1, () => {
    isMissing = true;
  });

  let spriteUrl = getBackgroundUrl(canvas);

  while (!spriteUrl && !isMissing && Date.now() <= giveUpAt) {
    await new Promise((resolve) => setTimeout(resolve, ICON_POLL_MS));
    spriteUrl = getBackgroundUrl(canvas);
  }

  stopDrawing?.();

  return spriteUrl;
}

/** The item's icon as a PNG data URL: the first frame of its sprite. */
export async function captureItemIcon(itemId: number): Promise<string | null> {
  const spriteUrl = await getSpriteUrl(itemId);

  if (!spriteUrl) return null;

  const sprite = new Image();

  sprite.src = spriteUrl;
  await sprite.decode();

  const canvas = createIconCanvas();
  const frame = [0, 0, ICON_SIZE_PX, ICON_SIZE_PX] as const;

  canvas.getContext('2d')?.drawImage(sprite, ...frame, ...frame);

  return canvas.toDataURL('image/png');
}
