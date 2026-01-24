# Chaos 架构说明

## 整体架构

Chaos 是一个简洁的多平台视频播放器，采用 React 作为核心 UI，通过不同的平台适配器支持 Web、桌面和移动端：

```
┌─────────────────────────────────────────────────────────┐
│              React 应用 (app/src/)                       │
│              React + Vite + Tailwind CSS                │
└─────────────────────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌───────────┐   ┌──────────────┐   ┌──────────────┐
│   Web     │   │  Electron    │   │  Capacitor   │
│  Browser  │   │  Desktop     │   │   Mobile     │
└───────────┘   └──────────────┘   └──────────────┘
     │                │                    │
     │                │                    │
     ▼                ▼                    ▼
┌──────────┐   ┌──────────────┐   ┌──────────────┐
│Blob URL  │   │  file://     │   │  原生文件访问  │
│临时存储   │   │  协议        │   │  (未来)       │
└──────────┘   └──────────────┘   └──────────────┘
```

## 平台实现细节

### 1. Web 版本

**架构**: 纯前端应用，无需后端

- **技术栈**: React + Vite + Tailwind CSS
- **部署**: Vercel 自动部署
- **存储**: localStorage（只保存在线视频）
- **视频源**:
  - 本地文件：通过 `<input type="file">` 选择，使用 `URL.createObjectURL()` 创建临时 Blob URL
  - Bilibili：嵌入 iframe
  - YouTube：嵌入 iframe
  - 其他：直接 URL

**特点**:
- ✅ 无需后端，完全在浏览器运行
- ✅ 部署简单，访问 https://chaos.yoga 即可使用
- ✅ 支持所有现代浏览器
- ⚠️ 本地视频使用 Blob URL，刷新页面后失效
- ⚠️ 不保存本地视频到历史记录

**本地视频限制**:
浏览器安全限制导致无法获取文件真实路径，因此：
- Blob URL 是临时的（`blob:http://localhost:5173/xxx`）
- 页面刷新后失效，无法恢复
- 只保存在线视频到 localStorage

### 2. Electron 桌面应用

**架构**: 桌面应用，增强的文件访问能力

- **技术栈**: Electron + React
- **打包工具**: electron-builder
- **存储**: localStorage（只保存在线视频）
- **视频源**:
  - 本地文件：通过文件对话框选择，使用 `file://` 协议
  - 在线视频：同 Web 版本

**实现方式**:
```javascript
// platforms/desktop/main.js
app.whenReady().then(() => {
  createWindow();
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false // 允许 file:// 协议
    }
  });

  mainWindow.loadFile('web/index.html');
}

// IPC：文件选择对话框
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Videos', extensions: ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'] }]
  });
  return result.canceled ? [] : result.filePaths;
});
```

**前端使用**:
```javascript
// 通过 file:// 协议加载本地视频
const fileUrl = `file://${filePath.replace(/\\/g, '/')}`;

// 视频元素直接播放
<video src={fileUrl} />
```

**特点**:
- ✅ 支持本地视频播放
- ✅ 使用 `file://` 协议，性能好
- ✅ 支持视频进度拖拽（Range 请求）
- ⚠️ 不保存本地视频到历史（设计决策）
- ✅ 可离线使用

**为什么不保存本地视频历史**:
- 简化实现，避免复杂的文件状态管理
- `file://` 协议稳定可靠，用户可以随时重新添加
- 在线视频需要保存，因为输入 URL 比较麻烦

### 3. Capacitor 移动应用

**架构**: 原生插件 + WebView

- **技术栈**: Capacitor + React
- **当前支持**: Android
- **计划支持**: iOS

**实现方式**:
```typescript
// 使用 Capacitor 文件插件
import { File } from '@capacitor/files';

// 读取本地文件（未来实现）
```

**特点**:
- ✅ 无需后端
- ✅ 原生文件访问能力
- ✅ 应用体积小
- 🚧 开发中

## 代码结构

### 项目结构

```
chaos/
├── app/                          # React 前端应用
│   ├── src/
│   │   ├── App.jsx              # 主应用组件
│   │   ├── assets/              # 静态资源
│   │   └── main.jsx             # 入口文件
│   ├── public/                   # 公共资源
│   ├── package.json
│   └── vite.config.js
├── platforms/
│   ├── desktop/                  # Electron 桌面应用
│   │   ├── main.js              # Electron 主进程
│   │   ├── preload.js           # 预加载脚本
│   │   ├── electron-builder.yml # 打包配置
│   │   └── package.json
│   └── mobile/                   # Capacitor 移动应用
│       └── android/             # Android 原生代码
├── scripts/                      # 构建脚本
│   ├── build/web.js             # Web 构建
│   ├── build/electron.js        # Electron 构建
│   └── build/mobile.js          # Android 构建
├── .github/workflows/            # GitHub Actions
│   └── build-desktop.yml        # 自动构建 Windows 版本
├── vercel.json                   # Vercel 部署配置
├── DEPLOYMENT.md                 # 部署指南
└── README.md                     # 项目说明
```

### 前端核心组件

```javascript
// app/src/App.jsx

// 平台检测
const isElectron = () => {
  return window.electronAPI?.isElectron();
};

// 处理本地视频文件
const processFiles = (files) => {
  setLibrary(prev => {
    const newVideos = [];

    files.forEach(file => {
      let fileUrl;

      if (isElectron() && typeof file === 'string') {
        // Electron: 使用 file:// 协议
        fileUrl = `file://${file.replace(/\\/g, '/')}`;

        // 检查重复
        if (prev.some(v => v.url === fileUrl) ||
            newVideos.some(v => v.url === fileUrl)) {
          return; // 跳过重复文件
        }
      } else {
        // Web: 使用 Blob URL
        fileName = file.name;

        // 检查重复（文件名+大小）
        if (prev.some(v => v.name === fileName && v.originalFile?.size === file.size) ||
            newVideos.some(v => v.name === fileName && v.originalFile?.size === file.size)) {
          return; // 跳过重复文件
        }

        fileUrl = URL.createObjectURL(file);
      }

      newVideos.push({
        id: Math.random().toString(36).substr(2, 9),
        url: fileUrl,
        name: fileName,
        type: 'local',
        originalFile: file
      });
    });

    return [...prev, ...newVideos];
  });
};

// 序列化保存（只保存在线视频）
const serializeVideos = (videos) => {
  return videos
    .filter(v => v.type === 'online')
    .map(v => ({
      id: v.id,
      name: v.name,
      type: v.type,
      url: v.url
    }));
};

// 反序列化恢复（只恢复在线视频）
const deserializeVideos = async (videoList) => {
  const restoredVideos = [];

  for (const videoData of videoList) {
    if (videoData.type === 'local') {
      continue; // 跳过本地视频
    }
    if (videoData.type === 'online') {
      restoredVideos.push(videoData);
    }
  }

  return restoredVideos;
};
```

## 数据流

### 添加本地视频流程

**Web 版本**:
```
用户选择文件
  ↓
File 对象
  ↓
URL.createObjectURL(file)
  ↓
Blob URL (blob:http://...)
  ↓
添加到播放列表和 library
  ↓
localStorage 保存（只保存在线视频）
```

**Electron 版本**:
```
用户点击"导入视频"
  ↓
electronAPI.openFileSelectDialog()
  ↓
Electron 文件选择对话框
  ↓
返回文件路径数组 ["C:\\Videos\\test.mp4"]
  ↓
转换为 file:// URL (file:///C:/Videos/test.mp4)
  ↓
检查重复（基于 file:// URL）
  ↓
添加到播放列表和 library
  ↓
localStorage 保存（只保存在线视频）
```

### 添加在线视频流程

```
用户输入链接
  ↓
识别平台（Bilibili/YouTube）
  ↓
生成播放 URL
  ↓
添加到播放列表和 library
  ↓
序列化保存到 localStorage
```

## 技术栈

### 前端
- **React 18**: UI 框架
- **Vite**: 构建工具
- **Tailwind CSS**: 样式框架
- **Lucide Icons**: 图标库

### 桌面应用
- **Electron**: 桌面应用框架
- **electron-builder**: 打包工具

### 移动应用
- **Capacitor**: 跨平台移动应用框架
- **Android Studio**: Android 开发工具

### CI/CD
- **Vercel**: Web 自动部署
- **GitHub Actions**: 自动构建和发布

## 核心功能实现

### 视频播放控制

```javascript
// 自定义视频控制
- 播放/暂停
- 进度条拖拽（支持 video seek）
- 音量控制
- 全屏切换
- 播放速度调整
```

### 重复文件检测

```javascript
// 防止重复添加同一文件
- Electron: 基于 file:// URL 完整路径
- Web: 基于文件名 + 大小组合
- 检查范围：已有 library + 当前批次
```

### 播放历史管理

```javascript
// 自动保存和恢复
- 只保存在线视频到 localStorage
- 本地视频不保存（可重新添加）
- 页面刷新自动恢复在线视频列表
```

## 构建和部署

### Web 版本
```bash
npm run build
# 输出: build/web/
# 自动部署到 Vercel: https://chaos.yoga
```

### Windows 桌面版
```bash
npm run build:electron:win
# 输出: build/electron/Chaos 1.0.0.exe
```

### Android 版本
```bash
npm run build:android
# 输出: platforms/mobile/android/app/build/outputs/apk/
```

### 自动化发布
```bash
# 创建版本标签
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0

# GitHub Actions 自动：
# 1. 构建 Windows 二进制
# 2. 创建 GitHub Release
# 3. 上传 .exe 文件
```

## 设计决策

### 为什么不保存本地视频到历史？

**理由**:
1. **简化实现**: 避免复杂的文件状态管理和同步问题
2. **用户体验**: 添加本地文件很简单（文件对话框支持多选）
3. **持久化问题**:
   - Web: Blob URL 刷新后失效
   - Electron: `file://` 协议稳定，但需要处理文件删除/移动等边界情况
4. **存储优化**: localStorage 有容量限制（5-10MB），不应存储大量路径

**替代方案**:
- 侧边栏 library 保存当前会话的所有视频（包括本地）
- 用户可以很方便地重新添加文件
- 未来可以添加"收藏"功能（手动标记重要视频）

### 为什么使用 file:// 协议而不是 custom protocol？

**方案对比**:

| 方案 | 优点 | 缺点 |
|------|------|------|
| file:// | 标准、稳定、支持 Range | 跨域限制 |
| local-video:// | 完全控制、无限制 | 需要自定义协议处理 |

**选择 file:// 的原因**:
- 标准协议，兼容性好
- HTML5 video 原生支持
- 自动处理 Range 请求（支持进度拖拽）
- 通过 `webSecurity: false` 可以解决跨域问题

## 未来改进方向

1. **移动端**: 完成 Android 和 iOS 的原生文件访问
2. **播放列表**: 支持保存/加载播放列表配置
3. **播放记录**: 记录每个视频的播放位置
4. **收藏功能**: 手动标记收藏视频
5. **主题系统**: 亮色/暗色主题切换
6. **快捷键**: 自定义播放器快捷键
7. **字幕支持**: 自动加载和显示字幕文件
