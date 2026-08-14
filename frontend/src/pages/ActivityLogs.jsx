import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  AlertTriangle,
  XCircle,
  Lock,
  Filter,
  Trash2,
  Calendar,
  Activity,
  Clock,
  Download,
} from 'lucide-react';
import { restrictionsAPI } from '../api/axios';
import { SectionHeader, Button, Badge, Card } from '../components/common';

const ActivityLogs = () => {
  const location = useLocation();
  const { childId, filter } = location.state || {};

  const [logs, setLogs] = useState([]);
  const [children, setChildren] = useState([]);
  const [activeChildId, setActiveChildId] = useState(childId || null);
  const [isLoading, setIsLoading] = useState(false);
  const [filterAction, setFilterAction] = useState(filter || 'ALL');
  const [dateRange, setDateRange] = useState('today'); // today, week, month, all

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [childRes, logRes] = await Promise.all([
        restrictionsAPI.getChildren(),
        restrictionsAPI.getLogs(),
      ]);
      setChildren(childRes.data);
      if (!activeChildId && childRes.data.length > 0)
        setActiveChildId(childRes.data[0].id);
      setLogs(logRes.data);
    } catch (err) {
      console.error('Failed to fetch activity logs', err);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const getLogStyle = (action) => {
    switch (action) {
      case 'WARNING':
        return {
          bg: 'bg-warning-100',
          border: 'border-warning-200',
          text: 'text-warning-700',
          icon: AlertTriangle,
          badge: 'warning',
        };
      case 'WINDOW_CLOSED':
      case 'APP_CLOSED':
        return {
          bg: 'bg-primary-100',
          border: 'border-primary-200',
          text: 'text-primary-700',
          icon: XCircle,
          badge: 'primary',
        };
      case 'SYSTEM_LOCKED':
        return {
          bg: 'bg-danger-100',
          border: 'border-danger-200',
          text: 'text-danger-700',
          icon: Lock,
          badge: 'danger',
        };
      default:
        return {
          bg: 'bg-soft-100',
          border: 'border-primary-500/30',
          text: 'text-white',
          icon: ShieldAlert,
          badge: 'neutral',
        };
    }
  };

  const filteredLogs = logs.filter((log) => {
    const childMatch =
      activeChildId === 'ALL' ||
      !activeChildId ||
      log.child === activeChildId ||
      log.child?.id === activeChildId;

    const actionMatch = filterAction === 'ALL' || log.action_taken === filterAction;

    return childMatch && actionMatch;
  });

  const sortedLogs = [...filteredLogs].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <SectionHeader
        title="Activity History"
        subtitle="Monitor all system events and security incidents"
        icon={Activity}
        size="lg"
        action={
          <Button
            variant="secondary"
            size="md"
            icon={Download}
          >
            Export Report
          </Button>
        }
      />

      {/* Filters */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="block mb-2 text-sm font-semibold text-white">
            Child Profile
          </label>
          <select
            className="w-full px-4 py-3 transition border rounded-lg border-primary-500/30 bg-surface-700 text-white focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
            value={activeChildId || ''}
            onChange={(e) =>
              setActiveChildId(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
            }
          >
            <option value="ALL">All Children</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2 text-sm font-semibold text-white">
            Event Type
          </label>
          <select
            className="w-full px-4 py-3 transition border rounded-lg border-primary-500/30 bg-surface-700 text-white focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
          >
            <option value="ALL">All Events</option>
            <option value="WARNING">Warnings</option>
            <option value="APP_CLOSED">App Closed</option>
            <option value="SYSTEM_LOCKED">System Locked</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 text-sm font-semibold text-white">
            Time Range
          </label>
          <select
            className="w-full px-4 py-3 transition border rounded-lg border-primary-500/30 bg-surface-700 text-white focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Activity Timeline */}
      <Card>
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-primary-500/30">
          <h3 className="flex items-center gap-2 font-bold text-white">
            <Clock className="w-5 h-5 text-primary-600" />
            Recent Activity
          </h3>
          <span className="text-sm font-medium text-dark-300">
            {sortedLogs.length} event{sortedLogs.length !== 1 ? 's' : ''}
          </span>
        </div>

        {isLoading && sortedLogs.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-dark-300">
            <div className="w-8 h-8 rounded-full border-2 border-primary-500/30 border-t-primary-500 animate-spin" />
          </div>
        ) : sortedLogs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-dark-300"
          >
            <Activity className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">No activity records found</p>
            <p className="text-sm">Try adjusting your filters</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-0"
          >
            {sortedLogs.map((log, idx) => {
              const style = getLogStyle(log.action_taken);
              const IconComponent = style.icon;

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-start gap-4 p-4 rounded-lg hover:bg-soft-50 transition-colors border-l-4 ${style.border} last:mb-0`}
                >
                  <div className={`p-3 rounded-lg flex-shrink-0 ${style.bg}`}>
                    <IconComponent className={`w-5 h-5 ${style.text}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-white">
                        {log.action_taken.replace(/_/g, ' ')}
                      </h4>
                      <Badge variant={style.badge} size="sm">
                        {log.child_name || 'System'}
                      </Badge>
                    </div>

                    <p className="mb-2 text-sm text-dark-300">{log.details}</p>

                    <div className="flex items-center gap-4 text-xs text-dark-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(log.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <button className="flex-shrink-0 p-2 transition rounded-lg text-dark-400 hover:text-danger-400 hover:bg-danger-500/10">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="text-center">
          <p className="mb-2 text-sm font-medium text-dark-300">Total Events</p>
          <p className="text-3xl font-bold text-white">{sortedLogs.length}</p>
        </Card>
        <Card className="text-center">
          <p className="mb-2 text-sm font-medium text-dark-300">Critical Alerts</p>
          <p className="text-3xl font-bold text-danger-600">
            {sortedLogs.filter((l) => l.action_taken === 'SYSTEM_LOCKED').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="mb-2 text-sm font-medium text-dark-300">Today's Events</p>
          <p className="text-3xl font-bold text-primary-600">
            {sortedLogs.filter(
              (l) =>
                new Date(l.timestamp).toDateString() === new Date().toDateString()
            ).length}
          </p>
        </Card>
      </div>
    </div>
  );
};

export default ActivityLogs;
