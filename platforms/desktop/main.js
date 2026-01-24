const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// [核心修复 1]：必须在 app ready 之前注册特权协议
// 允许该协议支持流、Fetch API 并绕过 CSP 检查
protocol.registerSchemesAsPrivileged([
  { 
    scheme: 'local-video', 
    privileges: { 
      secure: true, 
      supportFetchAPI: true, 
      bypassCSP: true, 
      stream: true  // 关键：允许流式传输视频数据
    } 
  }
]);

let mainWindow;

// [核心修复 2]：使用现代 protocol.handle API
function setupLocalVideoProtocol() {
  protocol.handle('local-video', async (request) => {
    try {
      // 提取路径并解码
      let urlPath = request.url.replace(/^local-video:\/\//, '');
      let filePath = decodeURIComponent(urlPath);

      // Windows 路径兼容：处理开头的斜杠 (例如 /C:/video.mp4 -> C:/video.mp4)
      if (process.platform === 'win32' && filePath.startsWith('/') && filePath.includes(':')) {
        filePath = filePath.slice(1);
      }

      const normalizedPath = path.normalize(filePath);

      // 生产环境调试日志
      console.log('[Protocol] Requesting:', normalizedPath);

      if (!fs.existsSync(normalizedPath)) {
        console.error('[Protocol] File NOT found:', normalizedPath);
        return new Response('File Not Found', { status: 404 });
      }

      // [核心技巧]：使用 net.fetch + pathToFileURL
      // 这会让 Electron 自动处理视频所需的 Range (分段请求)
      const fileUrl = pathToFileURL(normalizedPath).toString();
      return net.fetch(fileUrl);
      
    } catch (error) {
      console.error('[Protocol] Critical Error:', error);
      return new Response('Internal Error', { status: 500 });
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false // 允许加载本地协议
    },
    title: 'Chaos'
  });

  Menu.setApplicationMenu(null);

  if (!app.isPackaged) {
    // 即使是生产环境也建议开启 DevTools 辅助定位
    mainWindow.webContents.openDevTools();
  }

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'web', 'index.html'));
  }
}

// 生命周期管理
app.whenReady().then(() => {
  setupLocalVideoProtocol(); // 注册处理器
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC：处理文件选择
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Videos', extensions: ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'] }]
  });
  return result.canceled ? [] : result.filePaths;
});