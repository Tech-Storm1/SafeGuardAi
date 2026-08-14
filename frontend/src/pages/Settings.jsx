import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Lock, MonitorSmartphone, Bell, Shield, Eye, EyeOff, User, Mail } from 'lucide-react';
import { SectionHeader, Button, Card, Alert } from '../components/common';
import { authAPI } from '../api/axios';

const SettingToggle = ({ label, description, defaultChecked = false, onChange = () => {} }) => (
  <div className="flex items-start justify-between gap-4 py-4 border-b border-primary-500/30 last:border-b-0">
    <div className="flex-1">
      <h4 className="font-semibold text-white">{label}</h4>
      <p className="mt-1 text-sm text-dark-300">{description}</p>
    </div>
    <label className="relative inline-flex items-center mt-1 cursor-pointer">
      <input
        type="checkbox"
        className="sr-only peer"
        defaultChecked={defaultChecked}
        onChange={onChange}
      />
      <div className="w-11 h-6 bg-surface-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-primary-400 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-primary-400 after:border-primary-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
    </label>
  </div>
);

const Settings = () => {
  const [profile, setProfile] = useState({ username: '', first_name: '', last_name: '', email: '' });
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [settings, setSettings] = useState({
    strictKiosk: true,
    stealth: false,
    alertsEnabled: true,
    aiDetection: true,
    screenTimeLimit: 240,
    focusMode: false,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setProfile(res.data);
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await authAPI.updateProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError("Failed to update profile details.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setError("Passwords do not match!");
      return;
    }
    try {
      await authAPI.changePassword({
        old_password: passwords.old,
        new_password: passwords.new
      });
      setPasswords({ old: '', new: '', confirm: '' });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to change password.");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  if (loading) return <div className="p-8 text-gray-400">Loading settings...</div>;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 animate-fadeIn"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <SectionHeader
          title="Parent Settings"
          subtitle="Manage your profile, account security, and system preferences"
          size="lg"
          icon={Shield}
        />
      </motion.div>

      {/* Success/Error Alerts */}
      {(saveSuccess || error) && (
        <motion.div variants={itemVariants}>
          {saveSuccess && (
            <Alert
              type="success"
              title="Success"
              message="Changes saved successfully."
              onClose={() => setSaveSuccess(false)}
            />
          )}
          {error && (
            <Alert
              type="error"
              title="Error"
              message={error}
              onClose={() => setError('')}
            />
          )}
        </motion.div>
      )}

      {/* Settings Sections */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Profile Details */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <User className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Parent Profile</h3>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-semibold text-white">First Name</label>
                  <input
                    type="text"
                    value={profile.first_name}
                    onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-semibold text-white">Last Name</label>
                  <input
                    type="text"
                    value={profile.last_name}
                    onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-2 text-sm font-semibold text-white">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-4 py-3 pl-10 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                  />
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-4" />
                </div>
              </div>
              <Button type="submit" variant="secondary" className="w-full justify-center">Update Profile Info</Button>
            </form>
          </Card>
        </motion.div>

        {/* Security & Access */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-red-500/20">
                <Lock className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Security & Password</h3>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-semibold text-white">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwords.old}
                    onChange={(e) => setPasswords({ ...passwords, old: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400">
                    {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-semibold text-white">New Password</label>
                  <input
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-semibold text-white">Confirm</label>
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    className="w-full px-4 py-3 border border-primary-500/30 rounded-lg bg-surface-700 text-white focus:bg-surface-600 focus:border-primary-400 outline-none transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <Button type="submit" variant="secondary" className="w-full justify-center">Change Password</Button>
            </form>
          </Card>
        </motion.div>

        {/* Notification Settings */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-blue-400/20">
                <Bell className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Notifications</h3>
            </div>

            <div className="space-y-2">
              <SettingToggle
                label="Alert Notifications"
                description="Get notified about security alerts and violations"
                defaultChecked={settings.alertsEnabled}
                onChange={(e) => setSettings({ ...settings, alertsEnabled: e.target.checked })}
              />
              <SettingToggle
                label="Daily Reports"
                description="Receive daily summary reports via email"
                defaultChecked={false}
              />
            </div>
          </Card>
        </motion.div>

        {/* Device Settings */}
        <motion.div variants={itemVariants}>
          <Card className="h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <MonitorSmartphone className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Device Configuration</h3>
            </div>

            <div className="space-y-2">
              <SettingToggle
                label="Strict Kiosk Mode"
                description="Prevents closing the app or accessing system functions"
                defaultChecked={settings.strictKiosk}
                onChange={(e) => setSettings({ ...settings, strictKiosk: e.target.checked })}
              />
              <SettingToggle
                label="AI Content Detection"
                description="Enable machine learning for harmful content detection"
                defaultChecked={settings.aiDetection}
                onChange={(e) => setSettings({ ...settings, aiDetection: e.target.checked })}
              />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Save Global Changes */}
      <motion.div variants={itemVariants} className="flex justify-end gap-3 pt-4 border-t border-primary-500/20">
        <Button variant="primary" onClick={() => setSaveSuccess(true)} icon={Save}>
          Save All System Preferences
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default Settings;
