/**
 * CapCut GPU Desktop - Electron Preload Script
 * Exposes safe Native Bridge to Renderer Process
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronApi', {
  isDesktop: true,
  getGpuTelemetry: () => ipcRenderer.invoke('get-gpu-telemetry'),
  downloadVideo: (payload) => ipcRenderer.invoke('download-video-link', payload),
  publishSocialVideo: (payload) => ipcRenderer.invoke('publish-social-video', payload),
  renderVideoNvenc: (projectData) => ipcRenderer.invoke('render-video-nvenc', projectData)
});
