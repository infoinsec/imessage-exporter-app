import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  getConversations: () => ipcRenderer.invoke('get-conversations'),
  exportConversation: (chatId: string) => ipcRenderer.invoke('export-conversation', chatId),
  fullBackup: () => ipcRenderer.invoke('full-backup'),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
});
