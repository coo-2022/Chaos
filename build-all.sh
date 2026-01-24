#!/bin/bash

# MagicVideo 全平台构建脚本

echo "🚀 开始构建 MagicVideo 全平台版本..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js"
    exit 1
fi

# 安装依赖
echo "📦 安装依赖..."
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 构建前端
echo "🔨 构建前端..."
cd frontend
npm run build
cd ..

# 构建 Electron 桌面应用
echo "🖥️  构建 Electron 桌面应用..."
cd frontend

# 检测操作系统
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "构建 Linux 版本..."
    npm run electron:build:linux
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "构建 macOS 版本..."
    npm run electron:build:mac
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "构建 Windows 版本..."
    npm run electron:build:win
fi

cd ..

echo "✅ 构建完成！"
echo "📁 桌面应用构建产物在: app/dist-electron/"

