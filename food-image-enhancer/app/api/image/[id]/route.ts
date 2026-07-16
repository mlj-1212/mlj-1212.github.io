import { NextRequest, NextResponse } from 'next/server';
import { imageStore } from '@/lib/imageStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: imageId } = await params;
    const type = request.nextUrl.searchParams.get('type') || 'enhanced';

    console.log(`[API] Fetching image: ${imageId}, type: ${type}`);

    // 从存储中获取图片
    const imageData = imageStore.get(imageId);

    if (!imageData) {
      return new NextResponse('图片不存在或已过期', {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
        },
      });
    }

    // 根据类型返回相应的图片
    const buffer = type === 'enhanced' ? imageData.enhanced : imageData.original;

    // 转换 Buffer 为 Uint8Array
    const uint8Array = new Uint8Array(buffer);

    return new NextResponse(uint8Array, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('[API] Error fetching image:', error);
    
    return new NextResponse('服务器错误', {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }
}