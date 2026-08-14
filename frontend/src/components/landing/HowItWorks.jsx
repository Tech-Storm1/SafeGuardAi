import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeader } from '../common';
import { Activity, Brain, BarChart3, AlertCircle, ChevronRight } from 'lucide-react';

export const HowItWorks = () => {
  const steps = [
    {
      icon: Activity,
      title: 'Monitor Digital Activity',
      description: 'Track browsing, apps, and device usage across multiple platforms with real-time tracking and analysis.',
      color: 'from-primary-600 to-primary-700',
    },
    {
      icon: Brain,
      title: 'AI Detection Engine',
      description: 'Advanced machine learning identifies harmful patterns, inappropriate content, and cyberbullying instantly.',
      color: 'from-secondary-500 to-secondary-600',
    },
    {
      icon: BarChart3,
      title: 'Learning Analytics',
      description: 'Measure growth, track learning progress, and monitor behavioral improvements through intelligent dashboards.',
      color: 'from-accent-400 to-accent-500',
    },
    {
      icon: AlertCircle,
      title: 'Smart Alerts & Reports',
      description: 'Get actionable insights with comprehensive safety reports and real-time alerts for concerns.',
      color: 'from-danger-500 to-danger-600',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 overflow-hidden">
      {/* Background animations */}
      <motion.div
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-500/20 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.3, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
        className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-secondary-500/15 to-transparent rounded-full blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <SectionHeader
            title="How SafeGuard AI Works"
            subtitle="A powerful 4-step process ensuring digital safety and optimal learning outcomes"
            size="lg"
            className="mb-4"
          />
          <p className="text-lg text-dark-400 max-w-2xl">
            Our intelligent system works 24/7 to protect your children while promoting healthy digital habits.
          </p>
        </motion.div>

        {/* Steps with connecting animation */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative"
        >
          {/* Animated connecting lines */}
          <svg className="absolute top-0 left-0 w-full h-96 pointer-events-none hidden lg:block" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7C3AED" />
                <stop offset="50%" stopColor="#00E5FF" />
                <stop offset="100%" stopColor="#39FF14" />
              </linearGradient>
            </defs>
            <motion.line
              x1="12.5%"
              y1="60"
              x2="87.5%"
              y2="60"
              stroke="url(#lineGrad)"
              strokeWidth="3"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.3 }}
            />
            {[25, 50, 75].map((x) => (
              <circle key={x} cx={`${x}%`} cy="60" r="6" fill="#0B0F19" stroke="url(#lineGrad)" strokeWidth="2" />
            ))}
          </svg>

          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: idx * 0.15, duration: 0.6 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative h-full"
            >
              {/* Card with glassmorphism */}
              <div className={`relative p-8 rounded-2xl overflow-hidden h-full bg-gradient-to-br ${step.color} shadow-lg shadow-primary-500/40 backdrop-blur-md hover:shadow-2xl hover:shadow-primary-500/60 transition-all duration-300 border border-primary-500/40`}>
                {/* Overlay gradient */}
                <div className="absolute inset-0 opacity-15 bg-gradient-to-br from-white to-transparent" />

                {/* Step number */}
                <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-primary-500/50 group-hover:scale-110 transition-transform">
                  <span className="text-white font-bold text-lg">{idx + 1}</span>
                </div>

                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 10 }}
                    transition={{ duration: 0.3 }}
                    className="p-3 rounded-lg bg-white/20 w-fit mb-4 backdrop-blur-sm border border-white/40 group-hover:bg-white/30 transition-colors"
                  >
                    <step.icon className="w-6 h-6 text-white" />
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-white mb-3 group-hover:translate-x-2 transition-transform">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-white/95 text-sm leading-relaxed mb-6">
                    {step.description}
                  </p>

                  {/* Arrow */}
                  <motion.div
                    className="flex items-center gap-2 text-white/80 group-hover:text-white transition-colors"
                    whileHover={{ x: 4 }}
                  >
                    <span className="text-xs font-semibold">Continue</span>
                    <ChevronRight className="w-4 h-4" />
                  </motion.div>
                </div>

                {/* Bottom accent line */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ delay: 0.5 + idx * 0.1, duration: 0.6 }}
                  className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-current via-white/30 to-transparent origin-left"
                />
              </div>

              {/* Connection arrow for mobile */}
              {idx < steps.length - 1 && (
                <div className="lg:hidden flex justify-center py-4">
                  <motion.div animate={{ y: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    <ChevronRight className="w-6 h-6 text-primary-600 rotate-90" />
                  </motion.div>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-16 grid grid-cols-3 gap-4 md:gap-8"
        >
          {[
            { number: '99.8%', label: 'Detection Accuracy' },
            { number: '<100ms', label: 'Response Time' },
            { number: '247M+', label: 'Interactions Monitored' },
          ].map((stat, idx) => (
            <div key={idx} className="text-center p-6 rounded-xl bg-gradient-to-br from-surface-700 to-surface-800 border border-primary-500/30">
              <p className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-100 via-secondary-300 to-accent-300 mb-2 drop-shadow-lg">
                {stat.number}
              </p>
              <p className="text-sm text-dark-400 font-medium">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
