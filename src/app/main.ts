import { app } from 'electron';
import { configureApp } from './configureApp';
import { registerItemIconScheme } from './ipc/serveItemIcons';
import { startLogging } from './logging/startLogging';
import { startApp } from './startApp';
import { appState } from './state';

configureApp();
registerItemIconScheme();

// See docs/decisions/app/single-instance.md
if (app.requestSingleInstanceLock()) {
  startLogging();
  void app.whenReady().then(startApp);
} else {
  app.quit();
}

app.on('second-instance', () => {
  appState.window?.restore();
  appState.window?.focus();
});

app.on('window-all-closed', () => app.quit());
