'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DownloadButtonProps {
  imageUrl: string;
  filename?: string;
  onDownload?: () => void;
}

export default function DownloadButton({
  imageUrl,
  filename = 'enhanced-food.jpg',
  onDownload,
}: DownloadButtonProps) {
  const [status, setStatus] = useState<'idle' | 'downloading' | 'completed'>('idle');

  const handleDownload = async () => {
    setStatus('downloading');
    
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      
      setStatus('completed');
      setTimeout(() => setStatus('idle'), 2000);
      
      onDownload?.();
    } catch (error) {
      console.error('Download failed:', error);
      setStatus('idle');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Button
        onClick={handleDownload}
        disabled={status === 'downloading'}
        className="relative h-14 px-8 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
        size="lg"
      >
        {/* 背景动画 */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-orange-400 to-orange-500"
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
        
        {/* 内容 */}
        <span className="relative flex items-center gap-2">
          {status === 'idle' && (
            <>
              <Download className="w-5 h-5" />
              <span>下载优化图</span>
            </>
          )}
          {status === 'downloading' && (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>下载中...</span>
            </>
          )}
          {status === 'completed' && (
            <>
              <Check className="w-5 h-5" />
              <span>下载完成</span>
            </>
          )}
        </span>
      </Button>
    </motion.div>
  );
}