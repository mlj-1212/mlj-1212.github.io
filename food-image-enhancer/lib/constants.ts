// 文件类型限制
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// 文件大小限制（10MB）
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// 支持的文件类型描述
export const ALLOWED_TYPES_TEXT = 'JPG、PNG、WebP';

// 文件大小限制描述
export const MAX_FILE_SIZE_TEXT = '10MB';

// 处理状态
export type ProcessingState = 'idle' | 'uploading' | 'processing' | 'completed' | 'error';

// 对比模式
export type CompareMode = 'slider' | 'side-by-side';

// 增强风格
export type EnhancementStyle = 'warm' | 'fresh' | 'rich' | 'professional';

// 风格配置
export const STYLE_CONFIG = {
  warm: {
    name: '暖色调',
    description: '温馨食欲感',
    params: {
      brightness: 1.05,
      saturation: 1.2,
      contrast: 1.2,
    },
  },
  fresh: {
    name: '清新风格',
    description: '明亮清爽',
    params: {
      brightness: 1.1,
      saturation: 1.1,
      contrast: 1.1,
    },
  },
  rich: {
    name: '浓郁风格',
    description: '色彩饱满',
    params: {
      brightness: 1.0,
      saturation: 1.4,
      contrast: 1.3,
    },
  },
  professional: {
    name: '专业模式',
    description: '质感细腻',
    params: {
      brightness: 1.05,
      saturation: 1.15,
      contrast: 1.25,
    },
  },
} as const;

// 错误类型
export enum AppError {
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

// 错误提示信息
export const ERROR_MESSAGES: Record<AppError, string> = {
  [AppError.FILE_TOO_LARGE]: '文件大小不能超过 10MB',
  [AppError.INVALID_FILE_TYPE]: '仅支持 JPG、PNG、WebP 格式',
  [AppError.PROCESSING_FAILED]: '处理失败，请重试',
  [AppError.NETWORK_ERROR]: '网络错误，请检查连接',
  [AppError.UNKNOWN_ERROR]: '发生未知错误，请稍后重试',
};

// 图片临时存储时间（5分钟）
export const IMAGE_STORAGE_TIME = 5 * 60 * 1000;