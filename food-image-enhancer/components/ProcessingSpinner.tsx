'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ProcessingSpinnerProps {
  previewImage?: string;
}

export default function ProcessingSpinner({ previewImage }: ProcessingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      {/* 动画圆环 */}
      <div className="relative w-32 h-32 mb-8">
        {/* 外圈旋转 */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-orange-200"
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
        
        {/* 内圈反向旋转 */}
        <motion.div
          className="absolute inset-2 rounded-full border-4 border-orange-400 border-dashed"
          animate={{ rotate: -360 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
        
        {/* 中心图标 */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center shadow-lg">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
        </motion.div>

        {/* 粒子效果 */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-orange-400"
            style={{
              top: '50%',
              left: '50%',
              marginTop: '-4px',
              marginLeft: '-4px',
            }}
            animate={{
              x: [
                0,
                Math.cos((i * Math.PI) / 4) * 60,
                0,
              ],
              y: [
                0,
                Math.sin((i * Math.PI) / 4) * 60,
                0,
              ],
              opacity: [0.8, 0.3, 0.8],
              scale: [1, 0.5, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.25,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* 提示文字 */}
      <motion.h3
        className="text-xl font-semibold text-gray-800 mb-2"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        正在让美食更诱人...
      </motion.h3>
      <p className="text-gray-400 text-sm mb-8">预计需要 2-3 秒</p>

      {/* 预览缩略图 */}
      {previewImage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="relative"
        >
          <img
            src={previewImage}
            alt="处理中"
            className="max-w-xs rounded-lg shadow-xl"
          />
          {/* 遮罩动画 */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-lg"
            animate={{ x: ['-100%', '100%'] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </motion.div>
      )}
    </div>
  );
}