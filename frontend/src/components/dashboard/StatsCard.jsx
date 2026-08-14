import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const StatsCard = ({
  title,
  value,
  unit = '',
  icon: Icon,
  trend = null,
  status = 'normal',
  onClick = null,
  className = '',
}) => {
  const statusConfig = {
    normal: 'bg-surface-700 border-primary-500/30',
    warning: 'bg-surface-700 border-accent-400/30',
    critical: 'bg-surface-700 border-danger-500/30',
    success: 'bg-surface-700 border-secondary-500/30',
  };

  const iconColor = {
    normal: 'text-primary-400',
    warning: 'text-accent-400',
    critical: 'text-danger-400',
    success: 'text-secondary-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={onClick ? { y: -4 } : undefined}
      onClick={onClick}
      className={`
        rounded-xl2 border p-6 transition-all duration-300
        ${statusConfig[status]}
        ${onClick ? 'cursor-pointer hover:shadow-lg hover:shadow-primary-500/30' : ''}
        ${className}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-dark-400 text-sm font-medium">{title}</p>
          
          <div className="flex items-baseline gap-2 mt-3">
            <h3 className="text-3xl font-bold text-white">{value}</h3>
            {unit && <span className="text-dark-400 font-medium">{unit}</span>}
          </div>

          {trend && (
            <div className={`flex items-center gap-1 mt-3 text-sm font-medium ${
              trend.isPositive ? 'text-secondary-400' : 'text-danger-400'
            }`}>
              {trend.isPositive ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{Math.abs(trend.value)}% vs last week</span>
            </div>
          )}
        </div>

        {Icon && (
          <div className={`p-3 rounded-lg bg-primary-500/20 ${iconColor[status]}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatsCard;
