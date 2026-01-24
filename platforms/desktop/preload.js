const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: () => true,  // 标识当前运行在 Electron 环境
  platform: () => process.platform,  // 获取平台信息 (win32, darwin, linux)
  openFileSelectDialog: () => ipcRenderer.invoke('dialog:openFile')  // 打开文件选择对话框
});
