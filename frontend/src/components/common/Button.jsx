import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  isLoading = false,
  className = '',
  iconClassName = '',
  type = 'button',
  ...props
}) => {
  const variants = {
    primary: 'btn-gradient hover:-translate-y-0.5',
    secondary: 'bg-surface-700/80 text-white border border-primary-500/30 hover:border-secondary-400/60 hover:bg-surface-600/90',
    outline: 'border border-primary-400/50 text-primary-100 bg-primary-500/10 hover:bg-primary-500/18 hover:border-secondary-300/70',
    danger: 'bg-danger-500 text-white hover:bg-danger-600 shadow-lg shadow-danger-500/25',
    ghost: 'text-dark-200 hover:text-white hover:bg-white/10',
    success: 'bg-accent-500 text-white hover:bg-accent-600 shadow-lg shadow-accent-500/20',
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm rounded-xl',
    md: 'px-5 py-3 text-sm rounded-xl',
    lg: 'px-7 py-4 text-base rounded-2xl',
  };

  return (
    <motion.button
      type={type}
      whileHover={{ scale: isLoading ? 1 : 1.015 }}
      whileTap={{ scale: isLoading ? 1 : 0.98 }}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : Icon ? (
        <Icon className={`h-5 w-5 ${iconClassName}`} />
      ) : null}
      {children}
    </motion.button>
  );
};

export default Button;
