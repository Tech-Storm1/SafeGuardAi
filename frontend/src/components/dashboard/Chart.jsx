import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp } from 'lucide-react';

export const SafetyChart = ({ title, subtitle, data = [] }) => {
  const maxValue = Math.max(...(data.map((d) => d.value) || [0]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="p-6 border bg-surface-800 rounded-xl2 border-primary-500/30"
    >
      <div className="mb-6">
        <h3 className="font-bold text-white">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>}
      </div>

      {data.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-dark-400">
          <BarChart3 className="w-12 h-12 opacity-20" />
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ width: 0 }}
              whileInView={{ width: '100%' }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-white">{item.label}</span>
                <span className="text-dark-400">{item.value}</span>
              </div>
              <div className="w-full h-2 overflow-hidden rounded-full bg-surface-700">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(item.value / maxValue) * 100}%` }}
                  transition={{ delay: idx * 0.1 + 0.2, duration: 0.6 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export const ProgressChart = ({ title, percentage, color = 'primary', label = '' }) => {
  const colorClasses = {
    primary: 'text-primary-500',
    success: 'text-accent-500',
    warning: 'text-warning-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      className="p-6 text-center border bg-surface-800 rounded-xl2 border-primary-500/30 text-dark-300"
    >
      <h3 className="mb-4 font-bold text-white">{title}</h3>

      <div className="relative w-32 h-32 mx-auto mb-4">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-dark-400"
          />
          <motion.circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            strokeWidth="8"
            className={colorClasses[color] || colorClasses.primary}
            initial={{ strokeDasharray: '0 1000' }}
            whileInView={{
              strokeDasharray: `${(percentage / 100) * 326} 326`,
            }}
            transition={{ duration: 1, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-white">{percentage}%</span>
        </div>
      </div>

      {label && <p className="text-sm text-text-secondary">{label}</p>}
    </motion.div>
  );
};

export default SafetyChart;
