import { WebContentsView } from 'electron';
import { handleHotkey } from '../navigation/handleHotkey';
import { trackAltKey } from '../navigation/trackAltKey';
import { getPreloadFile, getViewFile } from '../paths';
import { closeDevToolsByHotkey } from './closeDevToolsByHotkey';

interface PageViewOptions {
  page: 'live' | 'overlay';
  background: string;
  onLoad: () => void;
}

export function createPageView({ page, background, onLoad }: PageViewOptions): WebContentsView {
  const view = new WebContentsView({
    webPreferences: {
      preload: getPreloadFile(page),
      contextIsolation: true,
      sandbox: true,
      // Nothing here needs it, and it loads dictionaries into every page.
      spellcheck: false,
    },
  });

  view.setBackgroundColor(background);
  view.webContents.on('before-input-event', handleHotkey);
  view.webContents.on('before-input-event', trackAltKey);
  closeDevToolsByHotkey(view.webContents);
  view.webContents.on('did-finish-load', onLoad);

  void view.webContents.loadFile(getViewFile(page));

  return view;
}
