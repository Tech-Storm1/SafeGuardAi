import React from 'react';

export const Badge = ({ children, variant = 'primary', size = 'md', icon: Icon, className = '', ...props }) => {
  const variants = {
    primary: 'bg-primary-500/15 text-primary-200 border-primary-400/35',
    success: 'bg-accent-500/15 text-accent-300 border-accent-400/35',
    warning: 'bg-warning-500/15 text-warning-300 border-warning-400/35',
    danger: 'bg-danger-500/15 text-danger-300 border-danger-400/35',
    secondary: 'bg-secondary-500/15 text-secondary-300 border-secondary-400/35',
    neutral: 'bg-white/10 text-dark-200 border-white/12',
  };

  const sizes = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`} {...props}>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </span>
  );
};

export default Badge;
