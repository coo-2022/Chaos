import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '../..');

// 解析命令行参数
const args = process.argv.slice(2);
const platform = args[0] || 'android'; // android 或 ios

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║       Chaos Mobile 构建脚本                          ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('');
console.log(`[Build] 目标平台: ${platform.toUpperCase()}`);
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

  // Step 2: 同步到 Capacitor
  console.log('[2/3] 同步到 Capacitor...');
  execSync('npx cap sync', {
    cwd: path.join(rootDir, 'app'),
    stdio: 'inherit'
  });
  console.log('[2/3] ✅ 同步完成');
  console.log('');

  // Step 3: 构建 APK (仅 Android)
  if (platform === 'android') {
    console.log('[3/3] 构建 Android APK...');

    // 设置 JAVA_HOME 环境变量
    const javaHome = process.platform === 'win32'
      ? 'C:\\Program Files\\Android\\Android Studio\\jbr'
      : '/usr/lib/jvm/java-17-openjdk';

    // 设置环境变量并执行 Gradle 构建
    const buildEnv = { ...process.env, JAVA_HOME: javaHome };

    if (process.platform === 'win32') {
      // Windows: 使用 PowerShell 或直接调用 gradlew.bat
      const gradlePath = path.join(rootDir, 'platforms/mobile/android/gradlew.bat');
      execSync(`"${gradlePath}" assembleDebug`, {
        cwd: path.join(rootDir, 'platforms/mobile/android'),
        stdio: 'inherit',
        env: buildEnv,
        shell: true
      });
    } else {
      // Linux/Mac: 直接执行 ./gradlew
      execSync('./gradlew assembleDebug', {
        cwd: path.join(rootDir, 'platforms/mobile/android'),
        stdio: 'inherit',
        env: buildEnv
      });
    }

    console.log('[3/3] ✅ APK 构建完成');
    console.log('');
  }

  console.log('═════════════════════════════════════════════════════════');
  console.log('✅ 移动端构建成功！');
  console.log('');

  if (platform === 'android') {
    const apkPath = path.join(rootDir, 'platforms/mobile/android/app/build/outputs/apk/debug/app-debug.apk');
    console.log(`📦 APK 位置: ${apkPath}`);
    console.log('');
    console.log('💡 安装到设备:');
    console.log('   adb install platforms/mobile/android/app/build/outputs/apk/debug/app-debug.apk');
  } else {
    console.log('💡 下一步:');
    console.log('   cd app && npx cap open ios  - 打开 Xcode');
  }
  console.log('═════════════════════════════════════════════════════════');

} catch (error) {
  console.error('');
  console.error('═════════════════════════════════════════════════════════');
  console.error('❌ Mobile 构建失败！');
  console.error(`错误: ${error.message}`);
  console.error('═════════════════════════════════════════════════════════');
  process.exit(1);
}
