import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeader, Button } from '../common';
import { Check, ArrowRight } from 'lucide-react';

export const PricingSection = () => {
  const plans = [
    {
      name: 'Starter',
      price: 'Free',
      description: 'Perfect for trying SafeGuard AI',
      color: 'from-blue-600 to-blue-700',
      features: [
        'Up to 2 children',
        'Basic content monitoring',
        'Weekly reports',
        'Community support',
        'Basic analytics',
      ],
      highlighted: false,
    },
    {
      name: 'Professional',
      price: '$9.99',
      period: '/month',
      description: 'For families wanting advanced protection',
      color: 'from-primary-600 to-primary-700',
      features: [
        'Unlimited children',
        'Advanced AI detection',
        'Real-time alerts',
        'Daily reports',
        'Priority support',
        'Custom screen time limits',
        'Multiple devices',
        'Activity analytics',
      ],
      highlighted: true,
      cta: 'Start Free Trial',
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For schools & institutions',
      color: 'from-secondary-600 to-secondary-700',
      features: [
        'Unlimited users',
        'Custom integrations',
        'Dedicated account manager',
        '24/7 premium support',
        'Advanced analytics',
        'API access',
        'Classroom management',
        'Custom branding',
      ],
      highlighted: false,
      cta: 'Contact Sales',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 overflow-hidden">
      {/* Background elements */}
      <motion.div
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary-500/20 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
        className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-secondary-500/15 to-transparent rounded-full blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <SectionHeader
            title="Transparent Pricing"
            subtitle="Choose the plan that fits your needs"
            size="lg"
          />
          <p className="text-lg text-dark-400 max-w-2xl mx-auto mt-4">
            All plans include real-time monitoring, basic analytics, and community support. Scale as you grow.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
        >
          {plans.map((plan, idx) => (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`group relative h-full ${plan.highlighted ? 'md:scale-105' : ''}`}
            >
              {/* Highlighted badge */}
              {plan.highlighted && (
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20"
                >
                  <div className="px-6 py-2 bg-gradient-to-r from-accent-400 to-primary-500 text-white font-bold text-sm rounded-full shadow-lg shadow-accent-400/50">
                    Most Popular 🎉
                  </div>
                </motion.div>
              )}

              {/* Card */}
              <div
                className={`relative rounded-2xl overflow-hidden h-full p-8 bg-gradient-to-br ${plan.color} shadow-lg hover:shadow-2xl transition-all duration-300 border-2 ${
                  plan.highlighted ? 'border-yellow-300' : 'border-white/20'
                } backdrop-blur-md`}
              >
                {/* Overlay */}
                <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white to-transparent" />

                {/* Content */}
                <div className="relative z-10 flex flex-col h-full">
                  {/* Plan name */}
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-white/80 text-sm mb-6">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    {plan.period && <span className="text-white/70 text-sm">{plan.period}</span>}
                  </div>

                  {/* Features list */}
                  <ul className="mb-8 flex-grow space-y-3">
                    {plan.features.map((feature, fidx) => (
                      <motion.li
                        key={fidx}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 + fidx * 0.03 }}
                        className="flex items-center gap-3 text-white/90 text-sm"
                      >
                        <Check className="w-5 h-5 flex-shrink-0 text-green-300" />
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <motion.button
                    whileHover={{ scale: 1.05, x: 4 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full px-6 py-3 rounded-lg bg-primary-500/20 backdrop-blur-sm border border-primary-400/50 text-primary-300 font-semibold hover:bg-primary-500/30 hover:border-primary-400 transition-all flex items-center justify-center gap-2 group/btn"
                  >
                    <span>{plan.cta || 'Choose Plan'}</span>
                    <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </motion.button>

                  {/* Bottom accent */}
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    transition={{ delay: 0.3 + idx * 0.1, duration: 0.6 }}
                    className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-white/40 to-transparent origin-left"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* FAQ or additional info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center p-8 rounded-2xl bg-surface-700 border border-primary-500/30"
        >
          <h3 className="text-2xl font-bold text-white mb-3">Questions about pricing?</h3>
          <p className="text-dark-400 mb-6">
            Contact our sales team at sales@safeguard.ai or schedule a free consultation.
          </p>
          <Button variant="primary">
            Schedule Demo
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingSection;
