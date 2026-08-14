import React from 'react';
import { motion } from 'framer-motion';
import { Card, SectionHeader } from '../common';
import {
  MessageSquare,
  Eye,
  Gamepad2,
  Clock,
  BarChart3,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import img1 from '../../assets/i1.jpg';
import img2 from '../../assets/i2.jpg';
import img3 from '../../assets/i3.jpg';
import img4 from '../../assets/i4.jpg';
import img5 from '../../assets/i5.jpg';
import img6 from '../../assets/i6.jpg';

const FeatureCard = ({ image, icon: Icon, title, description, index, color }) => {
  const gradients = [
    'from-primary-600 to-secondary-500',
    'from-secondary-500 to-accent-400',
    'from-accent-400 to-danger-500',
    'from-danger-500 to-primary-600',
    'from-primary-600 to-accent-400',
    'from-secondary-500 to-danger-500',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -12, scale: 1.02 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group h-full"
    >
      <div className={`relative rounded-2xl overflow-hidden h-full bg-gradient-to-br ${gradients[index]} p-8 border border-primary-500/40 shadow-lg shadow-primary-500/30 backdrop-blur-md hover:shadow-2xl hover:shadow-primary-500/50 transition-all duration-300`}>
        {/* Gradient Overlay Effect */}
        <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-white/30 to-transparent" />
        
        {/* Background Image */}
        <div className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10">
          {/* Icon */}
          <motion.div
            whileHover={{ scale: 1.2, rotate: 10 }}
            transition={{ duration: 0.3 }}
            className="p-3 rounded-xl bg-white/20 w-fit mb-4 backdrop-blur-sm border border-white/40"
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>

          {/* Title */}
          <h3 className="font-bold text-white mb-3 text-lg group-hover:translate-x-2 transition-transform">
            {title}
          </h3>

          {/* Description */}
          <p className="text-white/95 text-sm leading-relaxed mb-4">
            {description}
          </p>

          {/* Arrow Indicator */}
          <motion.div
            className="flex items-center gap-2 text-white/90 group-hover:text-white transition-colors"
            whileHover={{ x: 4 }}
          >
            <span className="text-xs font-semibold">Learn More</span>
            <ArrowRight className="w-4 h-4" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export const FeaturesSection = () => {
  const features = [
    {
      image: img1,
      icon: MessageSquare,
      title: 'Cyberbullying Detection',
      description: 'AI-powered detection of harmful language, threats, and cyberbullying patterns in real-time conversations.',
    },
    {
      image: img2,
      icon: Eye,
      title: 'Harmful Content Monitoring',
      description: 'Advanced computer vision and NLP to identify inappropriate visual and textual content automatically.',
    },
    {
      image: img3,
      icon: Gamepad2,
      title: 'Adaptive Learning Games',
      description: 'Engaging educational games that adapt to children\'s learning pace and cognitive development.',
    },
    {
      image: img4,
      icon: Clock,
      title: 'Screen-Time Control',
      description: 'Smart screen time management with focus mode to promote healthy digital habits.',
    },
    {
      image: img5,
      icon: BarChart3,
      title: 'Safety & Progress Reports',
      description: 'Comprehensive reports showing child safety metrics, learning progress, and behavioral insights.',
    },
    {
      image: img6,
      icon: Sparkles,
      title: 'Real-Time Monitoring',
      description: 'Instant alerts and notifications for parents and educators about potential safety concerns.',
    },
  ];

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900 overflow-hidden">
      {/* Background Elements */}
      <motion.div
        animate={{ opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-secondary-500/30 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.3, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
        className="absolute -bottom-20 -left-20 w-96 h-96 bg-gradient-to-br from-accent-400/20 to-transparent rounded-full blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <SectionHeader
            title="Core Features"
            subtitle="SafeGuard AI provides comprehensive digital safety and adaptive learning solutions"
            size="lg"
            className="mb-4"
          />
          <p className="text-lg text-dark-400 max-w-2xl">
            Combining advanced AI technology with intuitive design to create a safer digital environment for children worldwide.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <FeatureCard
              key={idx}
              {...feature}
              index={idx}
            />
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 text-center p-8 rounded-2xl bg-gradient-to-r from-primary-500/20 to-secondary-500/20 border border-primary-500/40"
        >
          <h3 className="text-2xl font-bold text-white mb-3">Want to explore all features?</h3>
          <p className="text-dark-400 mb-6 max-w-xl mx-auto">
            Get started with SafeGuard AI today and give your children the digital safety they deserve.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesSection;
