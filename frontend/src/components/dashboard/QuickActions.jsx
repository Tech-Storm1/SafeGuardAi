import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../common';
import {
  AlertCircle,
  FileText,
  BookOpen,
  Focus,
  Users,
  Zap,
} from 'lucide-react';

const ActionButton = ({ icon: Icon, label, onClick, variant = 'primary' }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`
      flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-all shadow-glow-soft hover:shadow-glow-medium
      ${
        variant === 'primary'
          ? 'bg-primary-500/10 hover:bg-primary-500/20 text-primary-300 border border-primary-500/20'
          : variant === 'success'
            ? 'bg-secondary-500/10 hover:bg-secondary-500/20 text-secondary-300 border border-secondary-500/20'
            : 'bg-surface-700 hover:bg-surface-600 text-text-primary border border-white/10'
      }
    `}
  >
    <Icon className="w-6 h-6" />
    <span className="text-xs font-medium text-center text-current">{label}</span>
  </motion.button>
);

export const QuickActions = ({ onAction = () => {} }) => {
  const actions = [
    {
      id: 'incidents',
      icon: AlertCircle,
      label: 'Review Incidents',
      variant: 'primary',
    },
    {
      id: 'report',
      icon: FileText,
      label: 'Generate Report',
      variant: 'primary',
    },
    { id: 'task', icon: BookOpen, label: 'Assign Task', variant: 'success' },
    { id: 'focus', icon: Focus, label: 'Focus Mode', variant: 'default' },
    { id: 'manage', icon: Users, label: 'Manage Students', variant: 'default' },
    { id: 'refresh', icon: Zap, label: 'Refresh Data', variant: 'default' },
  ];

  return (
    <div>
      <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action) => (
          <ActionButton
            key={action.id}
            icon={action.icon}
            label={action.label}
            variant={action.variant}
            onClick={() => onAction(action.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
