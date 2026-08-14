import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeader } from '../common';
import { Star } from 'lucide-react';

export const TestimonialsSection = () => {
  const testimonials = [
    {
      quote: 'SafeGuard AI has been a game-changer for our family. The real-time alerts give us peace of mind.',
      author: 'Sarah Johnson',
      role: 'Parent, California',
      rating: 5,
      avatar: '👩‍👩‍👧',
      color: 'from-primary-600 to-primary-700',
    },
    {
      quote: 'Our whole institution uses SafeGuard AI. The reports are comprehensive and the support is excellent.',
      author: 'Dr. Michael Chen',
      role: 'School Principal, Singapore',
      rating: 5,
      avatar: '👨‍💼',
      color: 'from-secondary-600 to-secondary-700',
    },
    {
      quote: 'The AI detection is incredibly accurate. We have significantly reduced cyberbullying incidents.',
      author: 'Emma Williams',
      role: 'Head of Digital Safety, UK',
      rating: 5,
      avatar: '👩‍🏫',
      color: 'from-accent-600 to-accent-700',
    },
    {
      quote: 'Implementing SafeGuard AI was seamless. The dashboard is intuitive and user-friendly.',
      author: 'James Rodriguez',
      role: 'IT Director, Brazil',
      rating: 5,
      avatar: '👨‍💻',
      color: 'from-danger-500 to-danger-600',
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
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 overflow-hidden">
      {/* Animated background */}
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-40 left-10 w-72 h-72 bg-gradient-to-br from-primary-200/30 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, delay: 2 }}
        className="absolute -bottom-40 -right-40 w-80 h-80 bg-gradient-to-br from-secondary-200/20 to-transparent rounded-full blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <SectionHeader
            title="Loved by Educators & Families"
            subtitle="Join thousands of satisfied users protecting children worldwide"
            size="lg"
          />
        </motion.div>

        {/* Testimonials Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {testimonials.map((testimonial, idx) => (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group"
            >
              <div className={`relative rounded-2xl overflow-hidden h-full p-8 bg-gradient-to-br ${testimonial.color} shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/20 backdrop-blur-md`}>
                {/* Overlay */}
                <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white to-transparent" />

                {/* Content */}
                <div className="relative z-10 flex flex-col h-full">
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <motion.div key={i} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                        <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                      </motion.div>
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-white/95 text-sm leading-relaxed mb-6 flex-grow italic">
                    "{testimonial.quote}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-4 border-t border-white/20">
                    <div className="text-3xl">{testimonial.avatar}</div>
                    <div className="min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {testimonial.author}
                      </p>
                      <p className="text-white/70 text-xs truncate">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom accent */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ delay: 0.3 + idx * 0.1, duration: 0.6 }}
                  className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-white/60 to-transparent origin-left"
                />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 p-8 rounded-2xl bg-surface-700 border border-primary-500/30"
        >
          {[
            { icon: '✅', stat: '98% Satisfaction', desc: 'User satisfaction rating' },
            { icon: '🚀', stat: '24/7 Support', desc: 'Around-the-clock assistance' },
            { icon: '🔒', stat: 'Zero Breaches', desc: 'Perfect security record' },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05 }}
              className="text-center"
            >
              <p className="text-4xl mb-2">{item.icon}</p>
              <p className="text-xl font-bold text-white mb-1">{item.stat}</p>
              <p className="text-sm text-dark-400">{item.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
