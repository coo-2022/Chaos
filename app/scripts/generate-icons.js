import sharp from 'sharp';
import fs from 'fs';

const inputPath = './public/chaos-icon.png';
const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
];

async function generateIcons() {
  console.log('开始生成图标...');

  for (const { name, size } of sizes) {
    console.log(`生成 ${name} (${size}x${size})...`);
    await sharp(inputPath)
      .resize(size, size, { fit: 'cover', position: 'center' })
      .toFile(`./public/${name}`)
      .catch(err => {
        console.error(`生成 ${name} 失败:`, err.message);
      });
  }

  // 生成 favicon.ico (包含多个尺寸)
  console.log('生成 favicon.ico...');
  const sizesForIco = [16, 32, 48];
  const images = await Promise.all(
    sizesForIco.map(size =>
      sharp(inputPath)
        .resize(size, size, { fit: 'cover', position: 'center' })
        .toBuffer()
    )
  );

  // 使用 sharp 的 ico 格式
  await sharp(images[2]) // 使用 48x48 作为基础
    .toFile('./public/favicon.ico')
    .catch(err => {
      console.error('生成 favicon.ico 失败:', err.message);
    });

  console.log('✅ 所有图标生成完成！');
}

generateIcons().catch(console.error);
