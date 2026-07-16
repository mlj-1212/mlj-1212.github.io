'use client';

import { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ALLOWED_TYPES, MAX_FILE_SIZE, ALLOWED_TYPES_TEXT, MAX_FILE_SIZE_TEXT, AppError, ERROR_MESSAGES } from '@/lib/constants';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export default function ImageUploader({ onFileSelect, disabled = false }: ImageUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // 验证文件
  const validateFile = useCallback((file: File): { valid: boolean; error?: string } => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { valid: false, error: ERROR_MESSAGES[AppError.INVALID_FILE_TYPE] };
    }
    if (file.size > MAX_FILE_SIZE) {
      return { valid: false, error: ERROR_MESSAGES[AppError.FILE_TOO_LARGE] };
    }
    return { valid: true };
  }, []);

  // 处理文件
  const handleFile = useCallback((file: File) => {
    setError(null);
    
    const validation = validateFile(file);
    if (!validation.valid) {
      setError(validation.error || '未知错误');
      return;
    }

    // 创建预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // 调用上传回调
    onFileSelect(file);
  }, [validateFile, onFileSelect]);

  // 拖拽事件处理
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragActive(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  // 点击上传
  const handleClick = useCallback(() => {
    if (disabled) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = ALLOWED_TYPES.join(',');
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files[0]) {
        handleFile(files[0]);
      }
    };
    input.click();
  }, [disabled, handleFile]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* 上传区域 */}
      <motion.div
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 ease-out
          ${isDragActive 
            ? 'border-orange-400 bg-orange-50 scale-[1.02]' 
            : 'border-gray-300 bg-white hover:border-orange-300 hover:bg-orange-25'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClick}
        whileHover={!disabled ? { scale: 1.01 } : {}}
        whileTap={!disabled ? { scale: 0.99 } : {}}
      >
        {/* 背景装饰 */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
          <div className={`absolute -top-24 -right-24 w-48 h-48 rounded-full transition-all duration-500 ${
            isDragActive ? 'bg-orange-200 opacity-30' : 'bg-orange-100 opacity-0'
          }`} />
          <div className={`absolute -bottom-24 -left-24 w-48 h-48 rounded-full transition-all duration-500 ${
            isDragActive ? 'bg-orange-200 opacity-30' : 'bg-orange-100 opacity-0'
          }`} />
        </div>

        {/* 内容 */}
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="relative z-10"
            >
              <img
                src={preview}
                alt="预览"
                className="max-h-64 mx-auto rounded-lg shadow-lg"
              />
              <p className="mt-4 text-sm text-gray-500">点击或拖拽可重新选择</p>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative z-10"
            >
              <motion.div 
                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 mb-6"
                animate={isDragActive ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
              >
                <Upload className={`w-10 h-10 ${isDragActive ? 'text-orange-600' : 'text-orange-500'}`} />
              </motion.div>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {isDragActive ? '松开鼠标上传' : '拖拽图片到此处'}
              </h3>
              <p className="text-gray-500 mb-6">或点击选择文件</p>
              
              <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <ImageIcon className="w-4 h-4" />
                  {ALLOWED_TYPES_TEXT}
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-300" />
                <span>最大 {MAX_FILE_SIZE_TEXT}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 错误提示 */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-600 text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 隐私提示 */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 text-center text-sm text-gray-400 flex items-center justify-center gap-2"
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400" />
        处理后即焚，不留存您的图片
      </motion.p>
    </div>
  );
}