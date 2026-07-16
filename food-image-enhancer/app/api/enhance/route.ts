import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { imageStore } from '@/lib/imageStore';
import { enhanceImage, validateImageType } from '@/lib/imageProcessing';
import { EnhancementStyle, MAX_FILE_SIZE, AppError, ERROR_MESSAGES } from '@/lib/constants';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const style = (formData.get('style') as EnhancementStyle) || 'warm';

    // 校验文件是否存在
    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: '请上传图片',
        },
        { status: 400 }
      );
    }

    // 校验文件大小
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: ERROR_MESSAGES[AppError.FILE_TOO_LARGE],
        },
        { status: 413 }
      );
    }

    // 读取文件内容
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 校验文件类型（Magic Number）
    if (!validateImageType(buffer)) {
      return NextResponse.json(
        {
          success: false,
          error: ERROR_MESSAGES[AppError.INVALID_FILE_TYPE],
        },
        { status: 400 }
      );
    }

    console.log(`[API] Processing image: ${file.name}, size: ${file.size}, style: ${style}`);

    // 增强图片
    const enhanced = await enhanceImage(buffer, style);

    // 生成唯一 ID
    const imageId = randomUUID();

    // 存储图片
    imageStore.set(imageId, {
      original: buffer,
      enhanced,
      timestamp: Date.now(),
    });

    console.log(`[API] Image processed successfully: ${imageId}`);

    // 返回结果
    return NextResponse.json({
      success: true,
      imageId,
      enhancedUrl: `/api/image/${imageId}?type=enhanced`,
      originalUrl: `/api/image/${imageId}?type=original`,
    });
  } catch (error) {
    console.error('[API] Error processing image:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: ERROR_MESSAGES[AppError.PROCESSING_FAILED],
      },
      { status: 500 }
    );
  }
}