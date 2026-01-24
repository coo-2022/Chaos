import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '../..');

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║       MagicVideo Web 构建脚本                         ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('');

try {
  // 构建前端（Vite 直接输出到 build/web）
  console.log('[1/1] 构建前端应用...');
  execSync('npm run build', {
    cwd: path.join(rootDir, 'app'),
    stdio: 'inherit'
  });
  console.log('[1/1] ✅ 前端构建完成');
  console.log('');

  console.log('═════════════════════════════════════════════════════════');
  console.log('✅ Web 构建成功！');
  console.log(`📦 输出目录: ${path.join(rootDir, 'build/web')}`);
  console.log('');
  console.log('💡 启动本地服务器测试:');
  console.log(`   cd ${path.join(rootDir, 'build/web')} && npx serve`);
  console.log('═════════════════════════════════════════════════════════');

} catch (error) {
  console.error('');
  console.error('═════════════════════════════════════════════════════════');
  console.error('❌ Web 构建失败！');
  console.error(`错误: ${error.message}`);
  console.error('═════════════════════════════════════════════════════════');
  process.exit(1);
}
