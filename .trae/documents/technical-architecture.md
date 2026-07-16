# 技术架构文档 - 美食图片美化工具

## 1. 技术栈选型

### 1.1 前端技术栈
- **框架**：Next.js 14（App Router）
- **语言**：TypeScript 5
- **样式方案**：Tailwind CSS 3
- **组件库**：shadcn/ui（基于 Radix UI）
- **动画**：Framer Motion
- **图标**：Lucide React
- **状态管理**：React useState + URL State（轻量级）

### 1.2 后端技术栈
- **运行时**：Node.js 18+
- **图片处理**：Sharp（高性能 Node.js 图片处理库）
- **文件存储**：内存存储（Map）+ 定时清理
- **API 设计**：Next.js API Routes（Route Handlers）

### 1.3 开发工具
- **包管理器**：pnpm（快速、节省空间）
- **代码规范**：ESLint + Prettier
- **类型检查**：TypeScript strict mode

## 2. 系统架构

### 2.1 整体架构图

```mermaid
graph TB
    subgraph "客户端 (Browser)"
        A[用户界面]
        B[图片上传组件]
        C[对比组件]
        D[下载功能]
    end

    subgraph "Next.js 应用"
        E[App Router]
        F[API Routes]
        G[图片处理服务]
        H[临时存储]
    end

    A --> B
    B --> E
    E --> F
    F --> G
    G --> H
    F --> C
    C --> D
```

### 2.2 数据流

```mermaid
sequenceDiagram
    participant U as 用户
    participant F as 前端
    participant A as API Route
    participant S as Sharp 处理
    participant M as 内存存储

    U->>F: 上传图片
    F->>F: 前端校验
    F->>A: POST /api/enhance
    A->>A: 后端校验
    A->>S: Sharp 处理图片
    S->>M: 存储临时图片
    M->>A: 返回图片 ID
    A->>F: 返回增强结果
    F->>F: 显示对比
    U->>F: 点击下载
    F->>F: 从内存获取并下载
```

## 3. 核心模块设计

### 3.1 图片上传模块

#### 3.1.1 文件校验规则
```typescript
// 文件类型校验
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// 文件大小限制（10MB）
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// 校验函数
function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: '仅支持 JPG、PNG、WebP 格式' };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: '文件大小不能超过 10MB' };
  }
  return { valid: true };
}
```

#### 3.1.2 上传流程
1. 用户选择/拖拽文件
2. 前端校验文件类型和大小
3. 显示缩略图预览
4. 自动调用上传 API
5. 显示处理动画

### 3.2 图片处理模块

#### 3.2.1 Sharp 处理流程
```typescript
import sharp from 'sharp';

// 基础增强处理
async function enhanceImage(inputBuffer: Buffer): Promise<Buffer> {
  return await sharp(inputBuffer)
    .resize(1920, 1920, { // 限制最大尺寸
      fit: 'inside',
      withoutEnlargement: true
    })
    .modulate({
      brightness: 1.05,  // 亮度 +5%
      saturation: 1.2,   // 饱和度 +20%
      hue: 0
    })
    .linear(1.2)         // 对比度 +20%
    .sharpen({
      sigma: 1,
      m1: 1,
      m2: 2
    })
    .jpeg({
      quality: 85,
      mozjpeg: true
    })
    .toBuffer();
}
```

#### 3.2.2 处理参数说明
- **亮度**：提升 5%，让美食更明亮
- **饱和度**：提升 20%，让颜色更鲜艳
- **对比度**：提升 20%，增强层次感
- **锐化**：适度锐化，突出细节
- **输出格式**：JPG，质量 85%，适合网络传输
- **尺寸限制**：最大 1920px，适合外卖平台

### 3.3 临时存储模块

#### 3.3.1 内存存储实现
```typescript
// 使用 Map 存储临时图片
const imageStore = new Map<string, {
  original: Buffer;
  enhanced: Buffer;
  timestamp: number;
}>();

// 定时清理（5分钟后删除）
const CLEANUP_INTERVAL = 5 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [id, data] of imageStore.entries()) {
    if (now - data.timestamp > CLEANUP_INTERVAL) {
      imageStore.delete(id);
    }
  }
}, 60 * 1000); // 每分钟检查一次
```

#### 3.3.2 生成唯一 ID
```typescript
import { randomUUID } from 'crypto';

function generateImageId(): string {
  return randomUUID();
}
```

### 3.4 对比组件模块

#### 3.4.1 滑动对比实现原理
```typescript
// 使用 CSS clip-path 实现滑动效果
const BeforeAfterSlider = ({ beforeImage, afterImage, position }) => {
  return (
    <div className="relative">
      {/* 原图层 */}
      <img src={beforeImage} className="absolute inset-0" />
      
      {/* 优化图层，使用 clip-path 控制显示区域 */}
      <img 
        src={afterImage} 
        className="absolute inset-0"
        style={{
          clipPath: `inset(0 0 0 ${position}%)`
        }}
      />
      
      {/* 滑动分割线 */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize"
        style={{ left: `${position}%` }}
      />
    </div>
  );
};
```

#### 3.4.2 并排对比实现
```typescript
const SideBySideComparison = ({ beforeImage, afterImage }) => {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="text-center mb-2">原图</div>
        <img src={beforeImage} className="w-full" />
      </div>
      <div>
        <div className="text-center mb-2">优化后</div>
        <img src={afterImage} className="w-full" />
      </div>
    </div>
  );
};
```

### 3.5 下载模块

#### 3.5.1 前端下载实现
```typescript
async function downloadImage(url: string, filename: string) {
  const response = await fetch(url);
  const blob = await response.blob();
  
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);
}
```

## 4. API 设计

### 4.1 POST /api/enhance

#### 4.1.1 请求
```typescript
// FormData
{
  image: File,
  style?: 'warm' | 'fresh' | 'rich' | 'professional'
}
```

#### 4.1.2 响应
```typescript
// 成功响应
{
  success: true,
  imageId: string,
  enhancedUrl: string,
  originalUrl: string
}

// 错误响应
{
  success: false,
  error: string
}
```

#### 4.1.3 实现代码
```typescript
import { NextRequest, NextResponse } from 'next/server';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import { imageStore } from '@/lib/imageStore';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    
    // 校验文件
    if (!file) {
      return NextResponse.json(
        { success: false, error: '请上传图片' },
        { status: 400 }
      );
    }
    
    // 处理图片
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const enhanced = await sharp(buffer)
      .modulate({ brightness: 1.05, saturation: 1.2 })
      .linear(1.2)
      .sharpen({ sigma: 1 })
      .jpeg({ quality: 85 })
      .toBuffer();
    
    // 存储图片
    const imageId = randomUUID();
    imageStore.set(imageId, {
      original: buffer,
      enhanced,
      timestamp: Date.now()
    });
    
    return NextResponse.json({
      success: true,
      imageId,
      enhancedUrl: `/api/image/${imageId}?type=enhanced`,
      originalUrl: `/api/image/${imageId}?type=original`
    });
    
  } catch (error) {
    return NextResponse.json(
      { success: false, error: '处理失败，请重试' },
      { status: 500 }
    );
  }
}
```

### 4.2 GET /api/image/[id]

#### 4.2.1 实现
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { imageStore } from '@/lib/imageStore';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const imageId = params.id;
  const type = request.nextUrl.searchParams.get('type');
  
  const imageData = imageStore.get(imageId);
  
  if (!imageData) {
    return new NextResponse('Image not found', { status: 404 });
  }
  
  const buffer = type === 'enhanced' ? imageData.enhanced : imageData.original;
  
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'no-store'
    }
  });
}
```

## 5. 状态管理

### 5.1 应用状态结构
```typescript
type AppState = {
  // 上传状态
  uploadState: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
  
  // 图片数据
  originalImage: File | null;
  enhancedUrl: string | null;
  originalUrl: string | null;
  imageId: string | null;
  
  // UI 状态
  compareMode: 'slider' | 'side-by-side';
  sliderPosition: number;
  
  // 错误信息
  error: string | null;
};
```

### 5.2 状态流转
```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> uploading: 选择文件
    uploading --> processing: 上传成功
    processing --> completed: 处理完成
    processing --> error: 处理失败
    completed --> idle: 重新上传
    error --> idle: 重试
```

## 6. 样式设计系统

### 6.1 颜色方案
```css
/* globals.css */
:root {
  /* 主色调 - 温暖橙红 */
  --color-primary: #FF6B35;
  --color-primary-light: #FF8F5C;
  --color-primary-dark: #E55A2B;
  
  /* 辅助色 - 米白背景 */
  --color-bg: #FFF8F0;
  --color-bg-secondary: #FFF0E0;
  
  /* 文字颜色 */
  --color-text: #333333;
  --color-text-light: #666666;
  
  /* 边框和分割线 */
  --color-border: #E8E0D8;
  
  /* 状态色 */
  --color-success: #4CAF50;
  --color-error: #F44336;
}
```

### 6.2 字体系统
```css
/* 使用 Google Fonts 加载思源黑体 */
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap');

body {
  font-family: 'Noto Sans SC', sans-serif;
}

/* 字号规范 */
.text-hero { font-size: 3rem; font-weight: 700; }    /* 48px - 标题 */
.text-h1 { font-size: 2rem; font-weight: 700; }      /* 32px - 大标题 */
.text-h2 { font-size: 1.5rem; font-weight: 600; }    /* 24px - 中标题 */
.text-body { font-size: 1rem; font-weight: 400; }    /* 16px - 正文 */
.text-small { font-size: 0.875rem; font-weight: 400; } /* 14px - 小字 */
```

### 6.3 响应式断点
```typescript
// Tailwind 配置
const screens = {
  'sm': '640px',   // 手机横屏
  'md': '768px',   // 平板竖屏
  'lg': '1024px',  // 平板横屏/小笔记本
  'xl': '1280px',  // 桌面
  '2xl': '1536px'  // 大屏桌面
};
```

## 7. 性能优化

### 7.1 图片处理优化
- 使用 Sharp 流式处理，避免内存溢出
- 限制输出尺寸，控制内存使用
- 使用 mozjpeg 压缩，减小文件体积

### 7.2 前端优化
- 使用 Next.js Image 组件自动优化
- 客户端图片预览使用 canvas 压缩
- 使用 Web Worker 处理大文件

### 7.3 缓存策略
- 图片 API 设置 `Cache-Control: no-store`
- 静态资源使用 Next.js 自动缓存
- 不使用 CDN，保持简单

## 8. 安全考虑

### 8.1 文件上传安全
- 前端校验：文件类型、文件大小
- 后端校验：Magic Number 校验（防止伪造扩展名）
- 限制文件大小：10MB
- 禁止执行权限

### 8.2 API 安全
- 不暴露文件系统路径
- 使用 UUID 作为图片 ID
- 设置合理的超时时间（30秒）
- 错误信息不暴露系统细节

### 8.3 隐私保护
- 图片处理后立即删除
- 不记录用户 IP
- 不使用 Cookie
- 不集成第三方分析工具

## 9. 错误处理

### 9.1 错误类型
```typescript
enum AppError {
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

const ERROR_MESSAGES: Record<AppError, string> = {
  [AppError.FILE_TOO_LARGE]: '文件大小不能超过 10MB',
  [AppError.INVALID_FILE_TYPE]: '仅支持 JPG、PNG、WebP 格式',
  [AppError.PROCESSING_FAILED]: '处理失败，请重试',
  [AppError.NETWORK_ERROR]: '网络错误，请检查连接',
  [AppError.UNKNOWN_ERROR]: '发生未知错误，请稍后重试'
};
```

### 9.2 错误处理流程
1. 捕获错误
2. 判断错误类型
3. 显示友好提示
4. 记录错误日志（控制台）
5. 提供重试选项

## 10. 测试策略

### 10.1 单元测试
- 文件校验函数测试
- 图片处理参数测试
- 组件渲染测试

### 10.2 集成测试
- 上传流程测试
- API 接口测试
- 下载功能测试

### 10.3 端到端测试
- 完整用户流程测试
- 移动端兼容性测试
- 边界情况测试

## 11. 部署方案

### 11.1 开发环境
```bash
npm install
npm run dev
# 访问 localhost:3000
```

### 11.2 生产环境
```bash
npm run build
npm run start
# 或使用 Vercel 一键部署
```

### 11.3 环境变量
```bash
# 可选：AI API Key（预留）
AI_API_KEY=your_api_key_here
```

## 12. 后续扩展

### 12.1 AI 增强接口
- 支持 Stability AI、DALL-E 等
- 根据图片内容智能调整参数
- 支持风格迁移

### 12.2 批量处理
- 支持多文件上传
- 异步处理队列
- 批量下载压缩包

### 12.3 历史记录
- 本地存储历史处理记录
- 支持重新下载
- 支持对比不同处理结果