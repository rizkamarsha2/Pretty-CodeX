const { contextBridge, shell } = require('electron');

// Expose a safe openExternal function to the renderer
contextBridge.exposeInMainWorld('electronAPI', {
  openExternal: (url) => shell.openExternal(url)
});
