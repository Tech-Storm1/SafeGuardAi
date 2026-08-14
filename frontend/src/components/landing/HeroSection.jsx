import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../common';
import { ArrowRight, Shield, Sparkles, Lock, Activity, Eye, Wifi } from 'lucide-react';
import heroImg from '../../assets/hero.png';

export const HeroSection = ({ onGetStarted = () => {}, onExplore = () => {} }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900">
      {/* Background Blobs */}
      <motion.div
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-primary-500/40 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        animate={{ opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
        className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-secondary-500/30 to-transparent rounded-full blur-3xl"
      />

      {/* Content Container */}
      <div className="relative z-10 flex items-center min-h-screen">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div variants={containerVariants} initial="hidden" animate="visible">
              <motion.div variants={itemVariants} className="mb-6 inline-flex">
                <div className="px-4 py-2 rounded-full bg-gradient-to-r from-primary-500/20 to-secondary-500/20 border border-primary-400/50 backdrop-blur-sm">
                  <span className="text-primary-300 text-sm font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    AI-Powered Protection
                  </span>
                </div>
              </motion.div>

              <motion.h1 variants={itemVariants} className="text-5xl md:text-6xl font-bold leading-tight mb-6 text-white">
                Protecting Children with
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-100 via-secondary-300 to-accent-300 mt-2 font-bold drop-shadow-2xl">
                  Intelligent Digital Safety
                </span>
              </motion.h1>

              <motion.p variants={itemVariants} className="text-lg text-dark-300 max-w-lg mb-8 leading-relaxed">
                SafeGuard AI combines advanced AI, real-time monitoring, and intelligent content detection to create a safer digital environment for children worldwide.
              </motion.p>

              <motion.div variants={itemVariants} className="space-y-3 mb-8">
                {[
                  { icon: Shield, text: 'Real-time threat detection' },
                  { icon: Lock, text: 'End-to-end encryption' },
                  { icon: Sparkles, text: 'AI-powered insights' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-white">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-primary-500/20 to-secondary-500/20">
                      <item.icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <span className="font-medium">{item.text}</span>
                  </div>
                ))}
              </motion.div>

              <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button onClick={onGetStarted} size="lg" variant="primary" icon={ArrowRight} className="shadow-lg shadow-primary-500/50 hover:shadow-xl hover:shadow-primary-500/70 transition-shadow">
                  Get Started Free
                </Button>
                <Button onClick={onExplore} size="lg" variant="outline" className="border-2 border-primary-500/50 hover:bg-primary-500/10">
                  Learn More
                </Button>
              </motion.div>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-4 pt-8 border-t border-primary-500/20">
                {['🔒 256-bit AES', '✅ GDPR Compliant', '⭐ 4.9/5 Rating'].map((badge, idx) => (
                  <span key={idx} className="text-sm font-medium text-dark-400">{badge}</span>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Column */}
            <motion.div variants={itemVariants} className="relative h-96 sm:h-[500px]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 via-transparent to-secondary-500/20 rounded-3xl blur-2xl" />
              <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 6, repeat: Infinity }} className="relative h-full rounded-3xl overflow-hidden border-2 border-primary-500/40 backdrop-blur-md shadow-2xl shadow-primary-500/20">
                <img src={heroImg} alt="SafeGuard AI dashboard preview" className="w-full h-full object-cover opacity-75" />
                <div className="absolute inset-0 bg-gradient-to-br from-surface-950/45 via-primary-900/20 to-secondary-500/20" />
                <div className="absolute left-5 right-5 top-5 rounded-2xl border border-white/15 bg-surface-950/55 p-4 backdrop-blur-xl">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary-300">Live Safety Score</p>
                      <p className="mt-1 text-3xl font-black text-white">97%</p>
                    </div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-300">
                      <Shield className="h-7 w-7" />
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-5 left-5 right-5 grid grid-cols-3 gap-3">
                  {[
                    { icon: Activity, label: '23 events' },
                    { icon: Eye, label: 'AI scan' },
                    { icon: Wifi, label: 'Online' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl border border-white/15 bg-surface-950/55 p-3 text-center backdrop-blur-xl">
                      <item.icon className="mx-auto mb-2 h-5 w-5 text-secondary-300" />
                      <p className="text-xs font-bold text-white">{item.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
