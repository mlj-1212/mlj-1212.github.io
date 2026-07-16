import sharp from 'sharp';
import { EnhancementStyle, STYLE_CONFIG } from './constants';

// 增强图片
export async function enhanceImage(
  inputBuffer: Buffer,
  style: EnhancementStyle = 'warm'
): Promise<Buffer> {
  const styleConfig = STYLE_CONFIG[style];
  const { brightness, saturation, contrast } = styleConfig.params;

  try {
    return await sharp(inputBuffer)
      // 限制最大尺寸，保持纵横比
      .resize(1920, 1920, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      // 亮度、饱和度、色温调整
      .modulate({
        brightness,
        saturation,
        hue: style === 'warm' ? -10 : 0, // 暖色调微调色温
      })
      // 对比度调整
      .linear(contrast, -(128 * (contrast - 1)))
      // 锐化处理
      .sharpen({
        sigma: 1.2,
        m1: 1,
        m2: 2,
        x1: 2,
        y2: 8,
      })
      // 输出为 JPEG
      .jpeg({
        quality: 85,
        mozjpeg: true,
        chromaSubsampling: '4:2:0',
      })
      .toBuffer();
  } catch (error) {
    console.error('[ImageProcessing] Error:', error);
    throw new Error('图片处理失败');
  }
}

// 验证图片类型（通过 Magic Number）
export function validateImageType(buffer: Buffer): boolean {
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }
  
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }
  
  // WebP: 52 49 46 46 ... 57 45 42 50
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return true;
  }
  
  return false;
}