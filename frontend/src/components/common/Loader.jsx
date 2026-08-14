import React from 'react';
import { motion } from 'framer-motion';

export const Loader = ({ size = 'md', fullScreen = false, label = 'Loading...' }) => {
  const sizes = { sm: 'h-6 w-6', md: 'h-10 w-10', lg: 'h-16 w-16' };
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-dark-300">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className={`${sizes[size] || sizes.md} rounded-full border-2 border-primary-500/20 border-t-secondary-300`}
      />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950/70 backdrop-blur-xl">{content}</div>;
  }

  return <div className="flex items-center justify-center py-8">{content}</div>;
};

export const SkeletonLoader = ({ rows = 3, className = '' }) => (
  <div className={`space-y-4 ${className}`}>
    {Array.from({ length: rows }).map((_, i) => (
      <motion.div
        key={i}
        className="h-12 rounded-2xl bg-shimmer-gradient bg-no-repeat"
        style={{ backgroundSize: '600px 100%' }}
        animate={{ backgroundPosition: ['-600px 0', '600px 0'] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'linear', delay: i * 0.05 }}
      />
    ))}
  </div>
);

export default Loader;
