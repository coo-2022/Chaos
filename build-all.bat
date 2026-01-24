@echo off
REM MagicVideo 全平台构建脚本 (Windows)

echo 🚀 开始构建 MagicVideo 全平台版本...

REM 检查 Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 错误: 未找到 Node.js，请先安装 Node.js
    exit /b 1
)

REM 安装依赖
echo 📦 安装依赖...
cd backend
call npm install
cd ..
cd frontend
call npm install
cd ..

REM 构建前端
echo 🔨 构建前端...
cd frontend
call npm run build
cd ..

REM 构建 Electron Windows 版本
echo 🖥️  构建 Electron Windows 版本...
cd frontend
call npm run electron:build:win
cd ..

echo ✅ 构建完成！
echo 📁 桌面应用构建产物在: frontend\dist-electron\

pause

