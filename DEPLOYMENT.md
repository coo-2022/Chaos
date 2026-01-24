# 🚀 自动化部署指南

## 概述

本项目已配置自动化 CI/CD 流程：

- ✅ **Vercel 自动部署** - 每次 push 到 main 分支自动部署到 https://chaos.yoga
- ✅ **GitHub Actions 自动构建** - 创建版本标签时自动构建 Windows 二进制并发布 Release

---

## 📦 自动化流程说明

### 1. Vercel 自动部署（已配置）

Vercel 通过 GitHub 集成已自动配置，每次推送代码到 `main` 分支时会自动部署。

**触发条件：**
- Push to `main` branch
- Pull Request merged to `main`

**部署位置：** https://chaos.yoga

---

### 2. GitHub Actions 自动构建（新增）

创建版本标签时，GitHub Actions 会自动：
1. 构建 Windows 版本的 Electron 应用
2. 创建 GitHub Release
3. 上传 `.exe` 文件到 Release

**触发条件：**
- Push tag matching `v*` (例如: v1.0.0, v1.0.1)
- 手动触发（GitHub Actions 页面）

---

## 🎯 发布新版本流程

### 步骤 1: 更新版本号

编辑 `platforms/desktop/package.json`:

```json
{
  "version": "1.0.1"  // 修改这个版本号
}
```

### 步骤 2: 提交代码

```bash
git add platforms/desktop/package.json
git commit -m "bump: version to 1.0.1"
git push origin main
```

### 步骤 3: 创建版本标签

```bash
git tag -a v1.0.1 -m "Release v1.0.1"
git push origin v1.0.1
```

### 步骤 4: 自动构建

推送标签后，GitHub Actions 会自动：
1. ✅ 在 Actions 页面启动构建任务
2. ✅ 构建 Windows 二进制文件
3. ✅ 创建 Release 并上传 `.exe` 文件

你可以在以下位置查看进度：
- Actions: https://github.com/coo-2022/MagicVideo/actions
- Releases: https://github.com/coo-2022/MagicVideo/releases

---

## 🔧 手动触发构建

如果需要手动触发构建（不创建新标签）：

1. 访问 https://github.com/coo-2022/MagicVideo/actions
2. 选择 "Build Desktop Application" workflow
3. 点击 "Run workflow" 按钮
4. 选择分支并点击运行

---

## 📋 工作流配置文件

**位置：** `.github/workflows/build-desktop.yml`

**功能：**
- 在 Windows 环境中构建 Electron 应用
- 自动从 `package.json` 读取版本号
- 创建格式化的 Release 说明
- 上传 `.exe` 文件到 Release
- 保留构建产物 30 天

---

## 🌐 Vercel 配置

**配置文件：** `vercel.json`

**设置：**
- 构建命令: `npm run build`
- 输出目录: `build/web`
- 域名: https://chaos.yoga

**注意：** Vercel 的自动部署已在项目连接到 Vercel 时自动配置，无需额外设置。

---

## ⚡ 快速发布命令

如果你想一键发布新版本，可以使用以下别名（添加到你的 `~/.bashrc` 或 `~/.zshrc`）：

```bash
# 添加发布函数
release() {
  if [ -z "$1" ]; then
    echo "Usage: release <version>"
    return 1
  fi

  # 更新版本号
  npm version $1 --workspaces=false

  # 提交并推送
  git add .
  git commit -m "chore: release $1"
  git push origin main

  # 创建并推送标签
  git tag -a v$1 -m "Release v$1"
  git push origin v$1

  echo "✅ Release $1 triggered!"
}
```

使用方法：
```bash
release 1.0.1
```

---

## 🎉 完成！

现在你的项目已经配置了完整的自动化流程：

- 📝 修改代码 → Push 到 GitHub
- 🌐 Vercel 自动部署到 https://chaos.yoga
- 🏷️ 创建版本标签
- 🤖 GitHub Actions 自动构建并发布 Windows 二进制

开发更高效，发布更简单！
