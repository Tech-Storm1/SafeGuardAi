import React from 'react';
import { motion } from 'framer-motion';

export const SectionHeader = ({
  title,
  subtitle,
  icon: Icon,
  eyebrow,
  action = null,
  size = 'md',
  align = 'left',
  className = '',
}) => {
  const sizes = {
    sm: 'text-xl sm:text-2xl',
    md: 'text-2xl sm:text-3xl',
    lg: 'text-3xl sm:text-4xl lg:text-5xl',
  };

  const centered = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between ${centered ? 'text-center sm:block' : ''} ${className}`}
    >
      <div className={centered ? 'mx-auto max-w-3xl' : 'max-w-3xl'}>
        {eyebrow && (
          <div className={`mb-3 inline-flex rounded-full border border-secondary-400/30 bg-secondary-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.22em] text-secondary-300 ${centered ? 'mx-auto' : ''}`}>
            {eyebrow}
          </div>
        )}
        <div className={`flex items-center gap-3 ${centered ? 'justify-center' : ''}`}>
          {Icon && (
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-primary-400/25 bg-primary-500/15 text-primary-300 shadow-glow-soft">
              <Icon className="h-6 w-6" />
            </span>
          )}
          <h2 className={`font-black tracking-tight text-gradient ${sizes[size] || sizes.md} font-display`}>
            {title}
          </h2>
        </div>
        {subtitle && <p className="mt-3 text-base leading-relaxed text-dark-300 sm:text-lg">{subtitle}</p>}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
};

export default SectionHeader;
