import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authAPI } from '../api/axios';
import { Shield, LogIn, Eye, EyeOff } from 'lucide-react';
import { Button, Alert } from '../components/common';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await authAPI.login(username, password);
      localStorage.setItem('access', response.data.access);
      localStorage.setItem('refresh', response.data.refresh);
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('profile_id', response.data.profile_id);
      localStorage.setItem('user_id', response.data.user_id);
      localStorage.setItem('username', response.data.username);
      
      alert(`Debug Success! Role: ${response.data.role}, Navigating...`);
      if (response.data.role === 'school') {
        navigate('/school');
      } else {
        navigate('/parent');
      }
    } catch (err) {
      alert(`Debug Error: ${err.message} \nResponse: ${err.response?.status} ${JSON.stringify(err.response?.data)}`);
      setError('Invalid username or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-gradient-to-br from-surface-900 via-surface-800 to-surface-900">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 rounded-full w-96 h-96 bg-primary-200 mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
      <div className="absolute bottom-0 left-0 rounded-full w-96 h-96 bg-secondary-200 mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute rounded-full top-1/2 left-1/2 w-96 h-96 bg-accent-200 mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />

      {/* Logo on top left */}
      <div className="absolute flex items-center gap-2 top-6 left-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary-600 to-secondary-600">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <span className="text-lg font-bold text-white">SafeGuard AI</span>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <motion.div
          variants={itemVariants}
          className="p-8 border rounded-2xl bg-surface-800/95 backdrop-blur-sm border-primary-500/30 shadow-lg shadow-primary-500/20"
        >
          {/* Header */}
          <div className="mb-8 text-center">
            <motion.div
              variants={itemVariants}
              className="flex justify-center mb-4"
            >
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary-600 to-primary-700 shadow-glow">
                <LogIn className="w-8 h-8 text-white" />
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="mb-2 text-3xl font-bold text-white"
            >
              Welcome Back
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-dark-300"
            >
              Sign in to manage digital safety
            </motion.p>
          </div>

          {/* Error Alert */}
          {error && (
            <motion.div
              variants={itemVariants}
              className="mb-6"
            >
              <Alert
                type="error"
                title="Login Failed"
                message={error}
                onClose={() => setError('')}
              />
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username Field */}
            <motion.div variants={itemVariants}>
              <label className="block mb-2 text-sm font-semibold text-white">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 transition-all duration-200 border border-primary-500/30 rounded-xl text-white bg-surface-800 focus:bg-surface-700 focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
                placeholder="Enter your username"
                required
                disabled={isLoading}
              />
            </motion.div>

            {/* Password Field */}
            <motion.div variants={itemVariants}>
              <label className="block mb-2 text-sm font-semibold text-white">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 transition-all duration-200 border border-primary-500/30 rounded-xl text-white bg-surface-700 focus:bg-surface-600 focus:border-primary-400 focus:ring-2 focus:ring-primary-500/30"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-dark-300 hover:text-primary-300 transition"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <Eye className="w-5 h-5" />
                  ) : (
                    <EyeOff className="w-5 h-5" />
                  )}
                </button>
              </div>
            </motion.div>

            {/* Remember Me & Forgot Password */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-between text-sm"
            >
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-primary-500/30 text-primary-400 focus:ring-2 focus:ring-primary-500/30"
                  defaultChecked
                />
                <span className="text-dark-300">Remember me</span>
              </label>
              <a
                href="#"
                className="font-medium transition text-primary-600 hover:text-primary-700"
              >
                Forgot password?
              </a>
            </motion.div>

            {/* Sign In Button */}
            <motion.div variants={itemVariants} className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full"
                icon={isLoading ? undefined : LogIn}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </motion.div>
          </form>

          {/* Divider */}
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-3 my-6"
          >
            <div className="flex-1 h-px bg-soft-200" />
            <span className="text-sm text-dark-300">Or continue with</span>
            <div className="flex-1 h-px bg-soft-200" />
          </motion.div>

          {/* Demo Account Info */}
          <motion.div
            variants={itemVariants}
            className="p-4 text-sm border rounded-lg bg-primary-50 border-primary-200 text-primary-900"
          >
            <p className="mb-1 font-semibold">Demo Account</p>
            <p>Username: <code className="font-mono text-xs bg-surface-700 px-1.5 py-0.5 rounded text-primary-300">admin</code></p>
            <p>Password: <code className="font-mono text-xs bg-surface-700 px-1.5 py-0.5 rounded text-primary-300">admin123</code></p>
          </motion.div>
        </motion.div>

        {/* Footer Text */}
        <motion.p
          variants={itemVariants}
          className="mt-8 text-sm text-center text-dark-300"
        >
          Protected by SafeGuard AI • Enterprise-grade security
        </motion.p>
      </motion.div>
    </div>
  );
}
