'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RotateCcw, Columns2, SlidersHorizontal } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import ProcessingSpinner from '@/components/ProcessingSpinner';
import BeforeAfterSlider from '@/components/BeforeAfterSlider';
import SideBySideComparison from '@/components/SideBySideComparison';
import DownloadButton from '@/components/DownloadButton';
import StyleSelector from '@/components/StyleSelector';
import { ProcessingState, CompareMode, EnhancementStyle, AppError, ERROR_MESSAGES } from '@/lib/constants';

export default function Home() {
  // 状态管理
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageId, setImageId] = useState<string | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [style, setStyle] = useState<EnhancementStyle>('warm');
  const [compareMode, setCompareMode] = useState<CompareMode>('slider');

  // 处理文件选择
  const handleFileSelect = useCallback(async (file: File) => {
    setProcessingState('uploading');
    setError(null);

    // 创建预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // 上传并处理图片
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('style', style);

      setProcessingState('processing');

      const response = await fetch('/api/enhance', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || ERROR_MESSAGES[AppError.PROCESSING_FAILED]);
      }

      setImageId(data.imageId);
      setOriginalUrl(data.originalUrl);
      setEnhancedUrl(data.enhancedUrl);
      setProcessingState('completed');
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : ERROR_MESSAGES[AppError.UNKNOWN_ERROR]);
      setProcessingState('error');
    }
  }, [style]);

  // 重新上传
  const handleReset = useCallback(() => {
    setPreviewUrl(null);
    setImageId(null);
    setOriginalUrl(null);
    setEnhancedUrl(null);
    setError(null);
    setProcessingState('idle');
    setCompareMode('slider');
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-orange-50">
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-16">
        {/* 头部 */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center shadow-lg"
            >
              <Sparkles className="w-6 h-6 text-white" />
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
              美食图片美化
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            让美食照片更诱人，提升外卖点击率
          </p>
        </motion.header>

        {/* 主内容区 */}
        <AnimatePresence mode="wait">
          {/* 上传状态 */}
          {processingState === 'idle' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* 上传组件 */}
              <ImageUploader onFileSelect={handleFileSelect} />

              {/* 风格选择 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <StyleSelector value={style} onChange={setStyle} />
              </motion.div>
            </motion.div>
          )}

          {/* 处理中状态 */}
          {(processingState === 'uploading' || processingState === 'processing') && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <ProcessingSpinner previewImage={previewUrl || undefined} />
            </motion.div>
          )}

          {/* 错误状态 */}
          {processingState === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="bg-red-50 border border-red-200 rounded-2xl p-8 mb-6">
                <p className="text-red-600 text-lg mb-4">{error}</p>
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                >
                  重试
                </button>
              </div>
            </motion.div>
          )}

          {/* 完成状态 */}
          {processingState === 'completed' && originalUrl && enhancedUrl && (
            <motion.div
              key="completed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* 成功提示 */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 text-green-600 bg-green-50 py-3 px-4 rounded-xl"
              >
                <Sparkles className="w-5 h-5" />
                <span className="font-medium">美化完成！</span>
              </motion.div>

              {/* 对比模式切换 */}
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setCompareMode('slider')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    compareMode === 'slider'
                      ? 'bg-orange-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>滑动对比</span>
                </button>
                <button
                  onClick={() => setCompareMode('side-by-side')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    compareMode === 'side-by-side'
                      ? 'bg-orange-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Columns2 className="w-4 h-4" />
                  <span>并排对比</span>
                </button>
              </div>

              {/* 图片对比 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                {compareMode === 'slider' ? (
                  <BeforeAfterSlider
                    beforeImage={originalUrl}
                    afterImage={enhancedUrl}
                  />
                ) : (
                  <SideBySideComparison
                    beforeImage={originalUrl}
                    afterImage={enhancedUrl}
                  />
                )}
              </motion.div>

              {/* 操作按钮 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
              >
                <DownloadButton
                  imageUrl={enhancedUrl}
                  filename={`enhanced-food-${imageId}.jpg`}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReset}
                  className="flex items-center gap-2 px-8 h-14 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>重新上传</span>
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部说明 */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 text-center text-sm text-gray-400"
        >
          <p>
            上传图片即表示您同意我们的服务条款。
            图片处理完成后将自动删除，不会留存。
          </p>
        </motion.footer>
      </div>
    </main>
  );
}