import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeader, Card } from '../common';
import { Users, School, Building2, Heart, ArrowRight } from 'lucide-react';

export const TargetUsersSection = () => {
  const users = [
    {
      icon: Users,
      title: 'Parents',
      description: 'Monitor and protect your children with comprehensive dashboards, real-time alerts, and detailed safety reports.',
      color: 'from-primary-600 to-primary-700',
      bgGradient: 'from-primary-50 to-primary-100',
      accent: 'text-primary-600',
      features: ['Real-time alerts', 'Usage reports', 'Safety insights'],
    },
    {
      icon: School,
      title: 'Schools',
      description: 'Create safer digital learning environments with classroom-level monitoring and student progress tracking.',
      color: 'from-secondary-600 to-secondary-700',
      bgGradient: 'from-secondary-50 to-secondary-100',
      accent: 'text-secondary-600',
      features: ['Classroom monitoring', 'Progress tracking', 'Parent reports'],
    },
    {
      icon: Building2,
      title: 'Institutions',
      description: 'Enterprise-grade solutions for managing digital safety across multiple facilities and student cohorts.',
      color: 'from-accent-600 to-accent-700',
      bgGradient: 'from-accent-50 to-accent-100',
      accent: 'text-accent-600',
      features: ['Multi-facility control', 'Advanced analytics', 'API access'],
    },
    {
      icon: Heart,
      title: 'Children',
      description: 'Kid-friendly gamified learning experiences with badges, rewards, and personalized educational content.',
      color: 'from-danger-500 to-danger-600',
      bgGradient: 'from-danger-50 to-danger-100',
      accent: 'text-danger-600',
      features: ['Gamification', 'Learning games', 'Badges & rewards'],
    },
  ];

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 overflow-hidden">
      {/* Background elements */}
      <motion.div
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-20 right-20 w-80 h-80 bg-gradient-to-br from-primary-500/30 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.3, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
        className="absolute -bottom-40 -left-10 w-80 h-80 bg-gradient-to-br from-secondary-500/20 to-transparent rounded-full blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <SectionHeader
            title="Built for Everyone"
            subtitle="SafeGuard AI serves all stakeholders in the child safety ecosystem"
            size="lg"
            className="mb-4"
            style={{ color: 'white' }}
          />
          <p className="text-lg text-white/80 max-w-2xl">
            Whether you're a parent, educator, or institution, we have tailored solutions for your unique needs.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {users.map((user, idx) => {
            const Icon = user.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -12, scale: 1.04 }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
                className="group h-full"
              >
                <div className={`relative rounded-2xl overflow-hidden h-full p-8 bg-gradient-to-br ${user.color} shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/20 backdrop-blur-md`}>
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 opacity-25 bg-gradient-to-br from-white to-transparent" />

                  {/* Background accent */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${user.bgGradient} opacity-20 rounded-full -mr-16 -mt-16`} />

                  {/* Content */}
                  <div className="relative z-10">
                    {/* Icon */}
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      transition={{ duration: 0.3 }}
                      className="p-3 rounded-xl bg-white/20 w-fit mb-4 backdrop-blur-sm border border-white/30"
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </motion.div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:translate-x-2 transition-transform">
                      {user.title}
                    </h3>

                    {/* Description */}
                    <p className="text-white/90 text-sm leading-relaxed mb-6">
                      {user.description}
                    </p>

                    {/* Features list */}
                    <ul className="space-y-2 mb-6">
                      {user.features.map((feature, fidx) => (
                        <motion.li
                          key={fidx}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 + fidx * 0.05 }}
                          className="text-sm text-white/80 flex items-center gap-2"
                        >
                          <div className="w-2 h-2 rounded-full bg-white/60" />
                          {feature}
                        </motion.li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <motion.button
                      whileHover={{ x: 4 }}
                      className="text-white/90 hover:text-white font-semibold text-sm flex items-center gap-2 transition-colors"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>

                  {/* Bottom accent line */}
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ delay: 0.3 + idx * 0.1, duration: 0.6 }}
                    className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-white/60 to-transparent origin-left"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TargetUsersSection;
