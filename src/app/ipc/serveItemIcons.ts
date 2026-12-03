import { protocol } from 'electron';
import { ITEM_ICON_SCHEME } from '../../shared/channels';
import type { IconStore } from '../services';

const ICON_HEADERS = {
  'content-type': 'image/png',
  'cache-control': 'max-age=31536000, immutable',
};

export function registerItemIconScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: ITEM_ICON_SCHEME, privileges: { standard: true, secure: true } },
  ]);
}

/** item-icon://icon/<itemId> */
export function serveItemIcons(iconStore: IconStore): void {
  protocol.handle(ITEM_ICON_SCHEME, (request) => {
    const itemId = Number(new URL(request.url).pathname.slice(1));
    const png = iconStore.get(itemId);

    if (!png) return new Response('', { status: 404 });

    return new Response(png, { headers: ICON_HEADERS });
  });
}
