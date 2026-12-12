// Minimal preload script for Electron BrowserWindow (contextIsolation enabled)
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('desktopRuntime', {
  platform: process.platform,
  isDesktopExe: true,
});
