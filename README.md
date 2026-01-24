# Chaos - 全平台视频播放器

一个简洁的多平台视频播放应用，支持本地视频、Bilibili、YouTube 等多种视频源。

## ✨ 功能特性

- 🎬 **多视频源支持**：本地文件、Bilibili、YouTube
- 📱 **全平台支持**：Web、桌面应用（Windows Electron）、移动应用（Android）
- 🎨 **现代化UI**：基于 React + Tailwind CSS
- 💾 **播放历史**：自动保存在线视频历史记录
- 🎯 **网格布局**：支持 1-4 列自动布局
- 🔄 **播放控制**：全部播放、全部暂停、清空列表
- 🔍 **重复检测**：自动检测并跳过重复添加的视频文件

## 🌐 平台支持

### Web 版本
直接在浏览器中运行，支持所有现代浏览器。

**在线体验**: https://chaos.yoga

**特点**：
- ✅ 支持本地视频（刷新后需重新添加）
- ✅ 支持在线视频（Bilibili、YouTube）
- ✅ 自动保存在线视频历史
- ⚠️ 本地视频使用 Blob URL，刷新后失效

### 桌面应用（Electron）
- ✅ Windows（支持自动构建和发布）
- 🚧 macOS（计划中）
- 🚧 Linux（计划中）

**特点**：
- ✅ 支持本地视频播放（使用 `file://` 协议）
- ✅ 视频进度拖拽（支持 Range 请求）
- ✅ 文件对话框支持多选
- ✅ 可离线使用
- ⚠️ 不保存本地视频历史（设计决策）

**下载**: https://github.com/coo-2022/MagicVideo/releases

### 移动应用（Capacitor）
- ✅ Android
- 🚧 iOS（计划中）

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装前端依赖
cd app
npm install
```

### 开发环境

#### Web 版本

```bash
cd app
npm run dev
```

访问 http://localhost:5173

#### Electron 桌面版

```bash
# 开发模式
npm run dev:electron

# 构建 Windows 版本
npm run build:electron:win
```

构建产物在 `build/electron/` 目录。

#### Android 移动版

```bash
# 构建 Android APK（一键构建）
npm run build:android

# 或分步构建
cd app
npm run build              # 构建前端
npx cap sync android       # 同步到 Android
npx cap open android       # 在 Android Studio 中打开
```

APK 输出: `platforms/mobile/android/app/build/outputs/apk/`

## 📖 使用说明

### 添加视频

1. **本地视频**：
   - Web: 点击"选择文件"按钮，或拖拽文件到窗口
   - Electron: 点击"导入视频"，使用文件对话框选择（支持多选）
2. **在线视频**：
   - 点击"添加链接"按钮
   - 输入 Bilibili 或 YouTube 链接
   - 点击"添加"

### 播放控制

- **播放/暂停**：点击视频或控制按钮
- **进度拖拽**：直接拖动进度条（支持本地视频和部分在线视频）
- **音量控制**：每个视频独立音量控制
- **全屏切换**：点击视频进入全屏

### 视频管理

- **侧边栏**：显示当前会话的所有视频（包括本地和在线）
- **播放历史**：自动保存在线视频，刷新后自动恢复
- **清除历史**：点击侧边栏底部的"清除历史播放记录"按钮
- **移除视频**：鼠标悬停在视频卡片上，点击删除按钮

### 布局切换

- **自动布局**：根据视频数量自动调整（1-4列）
- **固定布局**：手动选择 1/2/3/4 列固定布局

## 📁 项目结构

```
chaos/
├── app/                      # React 前端应用
│   ├── src/
│   │   ├── App.jsx          # 主应用组件
│   │   ├── assets/          # 静态资源（图标、QR码等）
│   │   └── main.jsx         # 入口文件
│   ├── public/               # 公共资源
│   ├── package.json
│   └── vite.config.js
├── platforms/
│   ├── desktop/              # Electron 桌面应用
│   │   ├── main.js          # Electron 主进程
│   │   ├── preload.js       # 预加载脚本
│   │   ├── electron-builder.yml  # 打包配置
│   │   └── package.json
│   └── mobile/               # Capacitor 移动应用
│       └── android/         # Android 原生代码
├── scripts/                  # 构建脚本
│   ├── build/web.js         # Web 构建
│   ├── build/electron.js    # Electron 构建
│   └── build/mobile.js      # Android 构建
├── .github/workflows/        # GitHub Actions
│   └── build-desktop.yml    # 自动构建 Windows 版本
├── docs/
│   └── ARCHITECTURE.md      # 架构文档
├── vercel.json              # Vercel 部署配置
├── DEPLOYMENT.md            # 自动化部署指南
└── README.md                # 项目说明
```

## 🛠️ 技术栈

### 前端
- **React 18** - UI 框架
- **Vite** - 构建工具
- **Tailwind CSS** - 样式框架
- **Lucide Icons** - 图标库

### 桌面应用
- **Electron** - 桌面应用框架
- **electron-builder** - 打包工具

### 移动应用
- **Capacitor** - 跨平台移动应用框架
- **Android Studio** - Android 开发工具

### CI/CD
- **Vercel** - Web 自动部署
- **GitHub Actions** - 自动构建和发布

## ❓ 常见问题

### 本地视频无法播放？
- 检查视频格式是否支持（推荐 MP4、WebM、OGG）
- 确保视频文件没有损坏
- Electron 版本使用 `file://` 协议，确保文件路径正确

### Bilibili/YouTube 无法播放？
- 检查网络连接
- 某些地区可能需要特殊网络环境访问 YouTube
- Bilibili 需要支持 iframe 嵌入

### 为什么本地视频不保存到历史？
- **Web 版本**: Blob URL 刷新后失效，无法持久化
- **Electron 版本**: 设计决策，简化实现，用户可随时重新添加
- 在线视频会自动保存，方便快速访问

### 重复添加同一文件怎么办？
- 应用会自动检测重复文件：
  - Electron: 基于完整文件路径
  - Web: 基于文件名 + 大小
- 重复文件会被自动跳过，不会创建多个条目

### 移动应用无法构建？
- 确保已安装 Android Studio
- 运行 `npx cap doctor` 检查环境
- 确保 Java JDK 17+ 已安装

## 📝 开发说明

### 平台检测

应用会自动检测运行平台：
- Web 浏览器
- Electron 桌面应用
- Capacitor 移动应用

不同平台的本地视频处理策略：
- **Web**: 使用 `URL.createObjectURL()` 创建 Blob URL
- **Electron**: 使用 `file://` 协议直接加载文件
- **移动端**: 计划使用 Capacitor File API

### 重复文件检测逻辑

```javascript
// Electron: 基于 file:// URL
if (prev.some(v => v.url === fileUrl) ||
    newVideos.some(v => v.url === fileUrl)) {
  return; // 跳过重复
}

// Web: 基于文件名 + 大小
if (prev.some(v => v.name === fileName && v.originalFile?.size === file.size) ||
    newVideos.some(v => v.name === fileName && v.originalFile?.size === file.size)) {
  return; // 跳过重复
}
```

## 🚀 自动化部署

### Web 版本
- 推送到 `main` 分支自动部署到 Vercel
- 访问: https://chaos.yoga

### 桌面版本
- 创建版本标签（如 `v1.0.0`）自动构建
- GitHub Actions 自动创建 Release
- 自动上传 Windows 二进制文件

详见 [DEPLOYMENT.md](DEPLOYMENT.md)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发流程
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

MIT

---

**Made with ❤️ by Chaos Team**
