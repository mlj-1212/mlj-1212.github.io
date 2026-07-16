'use client';

import { motion } from 'framer-motion';

interface SideBySideComparisonProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export default function SideBySideComparison({
  beforeImage,
  afterImage,
  beforeLabel = '原图',
  afterLabel = '优化后',
}: SideBySideComparisonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      {/* 原图 */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-700">{beforeLabel}</h3>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
            上传文件
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl shadow-lg">
          <img
            src={beforeImage}
            alt={beforeLabel}
            className="w-full aspect-[4/3] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        </div>
      </motion.div>

      {/* 优化后 */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="flex flex-col"
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-orange-600">{afterLabel}</h3>
          <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full font-medium">
            已增强
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl shadow-lg ring-2 ring-orange-400/50">
          <img
            src={afterImage}
            alt={afterLabel}
            className="w-full aspect-[4/3] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-orange-500/10 to-transparent" />
        </div>
      </motion.div>
    </div>
  );
}