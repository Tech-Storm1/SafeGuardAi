import React, { useState } from 'react';
import { schoolAPI } from '../api/axios';
import { UserPlus, ShieldCheck } from 'lucide-react';

const LinkStudent = () => {
  const [linkForm, setLinkForm] = useState({ parent_username: '', child_name: '', age: 10, device_id: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await schoolAPI.linkChild(linkForm);
      alert("Child linked successfully!");
      setLinkForm({ parent_username: '', child_name: '', age: 10, device_id: '' });
    } catch (error) {
      alert("Failed to link child: " + (error.response?.data?.error || "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans max-w-3xl mx-auto mt-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="h-14 w-14 bg-dashboard-neon-blue/20 text-dashboard-neon-blue rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-dashboard-neon-blue/40">
          <UserPlus className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Link Student</h1>
          <p className="text-gray-400 mt-1">Register a new student device and link it to a parent account.</p>
        </div>
      </div>
      
      <div className="bg-dashboard-panel/40 backdrop-blur-md rounded-[2rem] p-8 border border-dashboard-border/50 shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-dashboard-neon-blue/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-dashboard-neon-purple/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4 pointer-events-none"></div>

        <form onSubmit={handleLinkSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Parent Username</label>
            <input required type="text" placeholder="e.g. parent123" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
              value={linkForm.parent_username} onChange={e => setLinkForm({...linkForm, parent_username: e.target.value})} />
          </div>
          <div>
            <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Child Name</label>
            <input required type="text" placeholder="e.g. John Doe" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
              value={linkForm.child_name} onChange={e => setLinkForm({...linkForm, child_name: e.target.value})} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Age</label>
              <input required type="number" min="1" max="18" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={linkForm.age} onChange={e => setLinkForm({...linkForm, age: e.target.value})} />
            </div>
            <div>
              <label className="block text-gray-300 text-sm font-semibold mb-2 ml-1">Device ID</label>
              <input required type="text" placeholder="Enter hardware device ID" className="w-full bg-surface-900/50 border border-surface-600 rounded-xl p-3.5 text-white focus:outline-none focus:border-dashboard-neon-blue transition-colors" 
                value={linkForm.device_id} onChange={e => setLinkForm({...linkForm, device_id: e.target.value})} />
            </div>
          </div>
          
          <div className="pt-4">
            <button type="submit" disabled={isSubmitting} className={`w-full flex items-center justify-center gap-2 bg-dashboard-neon-blue/20 hover:bg-dashboard-neon-blue/30 text-dashboard-neon-blue border border-dashboard-neon-blue/50 font-bold py-4 rounded-xl transition-all shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}>
              <ShieldCheck className="h-5 w-5" />
              {isSubmitting ? 'Linking Student...' : 'Link & Register Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkStudent;
