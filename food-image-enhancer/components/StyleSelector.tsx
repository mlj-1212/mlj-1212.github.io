'use client';

import { motion } from 'framer-motion';
import { Palette } from 'lucide-react';
import { EnhancementStyle, STYLE_CONFIG } from '@/lib/constants';

interface StyleSelectorProps {
  value: EnhancementStyle;
  onChange: (style: EnhancementStyle) => void;
  disabled?: boolean;
}

export default function StyleSelector({
  value,
  onChange,
  disabled = false,
}: StyleSelectorProps) {
  const styles = Object.entries(STYLE_CONFIG) as [EnhancementStyle, typeof STYLE_CONFIG.warm][];

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-3">
        <Palette className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-600">风格选择</span>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {styles.map(([styleKey, styleConfig]) => (
          <motion.button
            key={styleKey}
            onClick={() => onChange(styleKey)}
            disabled={disabled}
            className={`
              relative px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300
              ${value === styleKey
                ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
            whileHover={!disabled && value !== styleKey ? { scale: 1.02 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
          >
            {/* 选中指示器 */}
            {value === styleKey && (
              <motion.div
                layoutId="style-indicator"
                className="absolute inset-0 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl"
                transition={{ type: 'spring', bounce: 0.2 }}
              />
            )}
            
            <div className="relative">
              <div className="font-semibold">{styleConfig.name}</div>
              <div className={`text-xs mt-0.5 ${
                value === styleKey ? 'text-orange-100' : 'text-gray-400'
              }`}>
                {styleConfig.description}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}