import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Shield, Zap, MessageSquare } from 'lucide-react';
import { Badge } from '../common';

const AlertItem = ({ alert, index }) => {
  const icons = {
    bullying: MessageSquare,
    content: AlertCircle,
    image: Shield,
    session: Zap,
  };

  const severityConfig = {
    critical: { color: 'danger', label: 'Critical' },
    high: { color: 'warning', label: 'High' },
    medium: { color: 'accent', label: 'Medium' },
    low: { color: 'secondary', label: 'Low' },
  };

  const Icon = icons[alert.type] || AlertCircle;
  const severity = severityConfig[alert.severity] || severityConfig.medium;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="flex gap-4 p-4 transition border-l-4 rounded-lg border-l-primary-500 bg-surface-700 hover:bg-surface-600"
    >
      <div className={`p-2 rounded-lg bg-primary-500/20 text-primary-300 flex-shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-white">{alert.title}</p>
            <p className="mt-1 text-xs text-dark-300">{alert.description}</p>
          </div>
          <Badge variant={severity.color} size="sm">{severity.label}</Badge>
        </div>
        <p className="mt-2 text-xs text-dark-400">{alert.timestamp}</p>
      </div>
    </motion.div>
  );
};

export const AlertFeed = ({ alerts = [], onViewAll = null }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Recent Alerts</h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm font-medium text-primary-300 hover:text-primary-200"
          >
            View all
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center text-dark-400">
          <Shield className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No alerts at this time</p>
        </div>
      ) : (
        <div className="space-y-2">
          {alerts.map((alert, idx) => (
            <AlertItem key={idx} alert={alert} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertFeed;
