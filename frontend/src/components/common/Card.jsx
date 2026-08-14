import React from 'react';
import { motion } from 'framer-motion';

export const Card = ({
  children,
  className = '',
  hoverable = false,
  interactive = false,
  onClick = null,
  ...props
}) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    whileHover={hoverable || interactive || onClick ? { y: -6 } : undefined}
    transition={{ duration: 0.35, ease: 'easeOut' }}
    onClick={onClick}
    className={`glass-card rounded-2xl p-5 sm:p-6 transition-all duration-300 ${hoverable || interactive || onClick ? 'cursor-pointer hover:border-secondary-400/45 hover:shadow-glow-medium' : ''} ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

export default Card;
