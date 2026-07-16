import { IMAGE_STORAGE_TIME } from './constants';

// 图片数据结构
interface ImageData {
  original: Buffer;
  enhanced: Buffer;
  timestamp: number;
}

// 使用全局 Map 存储临时图片
declare global {
  // eslint-disable-next-line no-var
  var imageStore: Map<string, ImageData> | undefined;
}

// 初始化图片存储
export const imageStore = globalThis.imageStore || new Map<string, ImageData>();

if (!globalThis.imageStore) {
  globalThis.imageStore = imageStore;
}

// 定时清理过期图片
if (typeof window === 'undefined') {
  setInterval(() => {
    const now = Date.now();
    imageStore.forEach((data, id) => {
      if (now - data.timestamp > IMAGE_STORAGE_TIME) {
        imageStore.delete(id);
        console.log(`[ImageStore] Cleaned up image: ${id}`);
      }
    });
  }, 60 * 1000); // 每分钟检查一次
}