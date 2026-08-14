import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Alert = ({ type = 'info', title, message, onClose, action = null, className = '' }) => {
  const typeConfig = {
    success: { icon: CheckCircle, wrap: 'bg-accent-500/12 border-accent-400/35', title: 'text-accent-200', text: 'text-accent-100/80', iconText: 'text-accent-300' },
    error: { icon: AlertCircle, wrap: 'bg-danger-500/12 border-danger-400/35', title: 'text-danger-200', text: 'text-danger-100/80', iconText: 'text-danger-300' },
    warning: { icon: AlertTriangle, wrap: 'bg-warning-500/12 border-warning-400/35', title: 'text-warning-200', text: 'text-warning-100/80', iconText: 'text-warning-300' },
    info: { icon: Info, wrap: 'bg-primary-500/12 border-primary-400/35', title: 'text-primary-200', text: 'text-primary-100/80', iconText: 'text-primary-300' },
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className={`flex gap-4 rounded-2xl border p-4 backdrop-blur-xl ${config.wrap} ${className}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconText}`} />
        <div className="min-w-0 flex-1">
          {title && <h4 className={`font-bold ${config.title}`}>{title}</h4>}
          {message && <p className={`mt-1 text-sm leading-relaxed ${config.text}`}>{message}</p>}
          {action && <div className="mt-3">{action}</div>}
        </div>
        {onClose && (
          <button onClick={onClose} className={`shrink-0 rounded-lg p-1 transition hover:bg-white/10 ${config.iconText}`}>
            <X className="h-5 w-5" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default Alert;
