import React, { useState, useEffect } from 'react';
import { schoolAPI } from '../api/axios';
import { Settings, Save, Lock, User, Mail } from 'lucide-react';

const SchoolSettings = () => {
  const [profile, setProfile] = useState({ id: '', school_name: '', contact_email: '', address: '' });
  const [passwords, setPasswords] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPass, setChangingPass] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await schoolAPI.getProfile();
      if (response.data.length > 0) {
        setProfile(response.data[0]);
      }
    } catch (error) {
      console.error("Error fetching school profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await schoolAPI.updateProfile(profile.id, {
        school_name: profile.school_name,
        contact_email: profile.contact_email,
        address: profile.address
      });
      alert("Profile updated successfully!");
    } catch (error) {
      alert("Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      alert("Passwords do not match!");
      return;
    }
    setChangingPass(true);
    try {
      await schoolAPI.changePassword({
        old_password: passwords.old_password,
        new_password: passwords.new_password
      });
      alert("Password changed successfully!");
      setPasswords({ old_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      alert(error.response?.data?.error || "Failed to change password.");
    } finally {
      setChangingPass(false);
    }
  };

  if (loading) return <div className="p-8 text-gray-400">Loading settings...</div>;

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-3 bg-blue-500/10 rounded-xl">
          <Settings className="w-8 h-8 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white">School Settings</h1>
          <p className="text-gray-400">Manage your school profile and account security</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Settings */}
        <div className="bg-surface-800 rounded-2xl p-6 border border-surface-700 shadow-xl">
          <div className="flex items-center gap-2 mb-6">
            <User className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Profile Details</h2>
          </div>
          
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">School Name</label>
              <div className="relative">
                <input required type="text" className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 pl-10 text-white focus:border-blue-500 outline-none transition-colors" 
                  value={profile.school_name} onChange={e => setProfile({...profile, school_name: e.target.value})} />
                <GraduationCap className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Contact Email</label>
              <div className="relative">
                <input required type="email" className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 pl-10 text-white focus:border-blue-500 outline-none transition-colors" 
                  value={profile.contact_email} onChange={e => setProfile({...profile, contact_email: e.target.value})} />
                <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Address</label>
              <textarea className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 text-white focus:border-blue-500 outline-none transition-colors min-h-[100px]" 
                value={profile.address || ''} onChange={e => setProfile({...profile, address: e.target.value})}></textarea>
            </div>
            <button disabled={savingProfile} type="submit" className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors mt-2">
              <Save className="w-4 h-4" />
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        {/* Password Settings */}
        <div className="bg-surface-800 rounded-2xl p-6 border border-surface-700 shadow-xl">
          <div className="flex items-center gap-2 mb-6">
            <Lock className="w-5 h-5 text-blue-400" />
            <h2 className="text-xl font-bold text-white">Change Password</h2>
          </div>
          
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-400 text-sm mb-1">Current Password</label>
              <input required type="password" title="Enter current password" placeholder="••••••••" className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 text-white focus:border-blue-500 outline-none transition-colors" 
                value={passwords.old_password} onChange={e => setPasswords({...passwords, old_password: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">New Password</label>
              <input required type="password" title="Enter new password" placeholder="••••••••" className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 text-white focus:border-blue-500 outline-none transition-colors" 
                value={passwords.new_password} onChange={e => setPasswords({...passwords, new_password: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1">Confirm New Password</label>
              <input required type="password" title="Confirm new password" placeholder="••••••••" className="w-full bg-surface-900 border border-surface-600 rounded-lg p-2.5 text-white focus:border-blue-500 outline-none transition-colors" 
                value={passwords.confirm_password} onChange={e => setPasswords({...passwords, confirm_password: e.target.value})} />
            </div>
            <button disabled={changingPass} type="submit" className="w-full flex items-center justify-center gap-2 bg-surface-700 hover:bg-surface-600 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors mt-2">
              <Lock className="w-4 h-4" />
              {changingPass ? "Changing..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Import missing icons
const GraduationCap = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
  </svg>
);

export default SchoolSettings;
