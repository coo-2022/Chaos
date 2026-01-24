import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '../..');

// 解析命令行参数
const args = process.argv.slice(2);
const target = args.find(arg => arg.startsWith('--'))?.replace('--', '') || 'win';

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║       MagicVideo Electron 构建脚本                     ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('');
console.log(`[Build] 目标平台: ${target.toUpperCase()}`);
console.log('');

try {
  // Step 1: 构建前端
  console.log('[1/3] 构建前端应用...');
  execSync('npm run build', {
    cwd: path.join(rootDir, 'app'),
    stdio: 'inherit'
  });
  console.log('[1/3] ✅ 前端构建完成');
  console.log('');

  // Step 2: 准备打包文件
  console.log('[2/3] 准备打包文件...');

  // 复制 build/web 到 platforms/desktop/web
  const webSource = path.join(rootDir, 'build/web');
  const webTarget = path.join(rootDir, 'platforms/desktop/web');

  fs.removeSync(webTarget);
  fs.copySync(webSource, webTarget);

  console.log('[2/3] ✅ 文件准备完成');
  console.log('');

  // Step 3: 打包 Electron 应用
  console.log('[3/3] 打包 Electron 应用...');

  // 设置环境变量
  const buildEnv = {
    ...process.env,
    CSC_IDENTITY_AUTO_DISCOVERY: 'false'
  };

  try {
    // 从 platforms/desktop 目录运行 electron-builder
    execSync(`npx electron-builder --${target}`, {
      cwd: path.join(rootDir, 'platforms/desktop'),
      stdio: 'inherit',
      env: buildEnv
    });
  } finally {
    // 清理临时文件
    fs.removeSync(webTarget);
  }

  console.log('[3/3] ✅ 打包完成');
  console.log('');

  console.log('═════════════════════════════════════════════════════════');
  console.log('✅ 构建成功！');
  console.log(`📦 输出目录: ${path.join(rootDir, 'build/electron')}`);
  console.log('═════════════════════════════════════════════════════════');

} catch (error) {
  console.error('');
  console.error('═════════════════════════════════════════════════════════');
  console.error('❌ 构建失败！');
  console.error(`错误: ${error.message}`);
  console.error('═════════════════════════════════════════════════════════');
  process.exit(1);
}
