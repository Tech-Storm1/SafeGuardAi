import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, AppWindow, Bell, LayoutDashboard, LogOut, Settings, Shield, X, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { name: 'Overview', path: '/parent', icon: LayoutDashboard, end: true },
  { name: 'School Updates', path: '/parent/school-updates', icon: Bell },
  { name: 'Restricted Keywords', path: '/parent/keywords', icon: Shield },
  { name: 'Restricted Apps', path: '/parent/apps', icon: Shield },
  { name: 'Allowed Apps', path: '/parent/allowed-apps', icon: AppWindow },
  { name: 'Activity Logs', path: '/parent/activity', icon: Activity },
  { name: 'Chat', path: '/parent/chat', icon: MessageCircle },
  { name: 'Settings', path: '/parent/settings', icon: Settings },
];

const SidebarContent = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    ['access', 'refresh', 'role', 'profile_id', 'username'].forEach((key) => localStorage.removeItem(key));
    navigate('/login');
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col text-white bg-dashboard-bg/50 backdrop-blur-3xl border-r border-dashboard-border/50">
      <div className="p-6 flex justify-center mt-2">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-dashboard-neon-blue/20 text-dashboard-neon-blue shadow-neon-blue">
          <Shield className="h-7 w-7" />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto space-y-2 px-4 mt-4 pb-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style dangerouslySetInnerHTML={{__html: `nav::-webkit-scrollbar { display: none; }`}} />
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group relative flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all duration-300 ${
                  isActive
                    ? 'text-dashboard-neon-blue'
                    : 'text-gray-500 hover:text-gray-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.div layoutId="sidebar-active" className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-dashboard-neon-blue rounded-r-full shadow-neon-blue" />}
                  <div className={`flex items-center justify-center h-12 w-12 rounded-2xl transition-all ${isActive ? 'bg-dashboard-neon-blue/10 shadow-[inset_0_0_15px_rgba(59,130,246,0.2)]' : 'hover:bg-white/5'}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-[10px] font-medium tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity absolute top-1/2 left-full ml-4 whitespace-nowrap bg-dashboard-panel border border-dashboard-border px-2 py-1 rounded-md z-50 pointer-events-none">
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 flex justify-center mb-4 shrink-0">
        <button
          onClick={handleLogout}
          className="group relative flex items-center justify-center h-12 w-12 rounded-2xl text-gray-500 hover:text-dashboard-neon-red hover:bg-dashboard-neon-red/10 transition-all"
        >
          <LogOut className="h-6 w-6" />
          <span className="text-[10px] font-medium tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity absolute top-1/2 left-full ml-4 whitespace-nowrap bg-dashboard-panel border border-dashboard-border px-2 py-1 rounded-md z-50 pointer-events-none">
            Logout
          </span>
        </button>
      </div>
    </div>
  );
};

const Sidebar = ({ isOpen = false, onClose }) => (
  <>
    <aside className="hidden h-screen w-24 shrink-0 lg:block z-40">
      <SidebarContent />
    </aside>

    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
          <motion.aside
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            exit={{ x: -100 }}
            transition={{ type: 'spring', damping: 28, stiffness: 240 }}
            className="fixed inset-y-0 left-0 z-50 w-24 border-r border-dashboard-border bg-dashboard-bg shadow-soft lg:hidden"
          >
            <button onClick={onClose} className="absolute right-4 top-4 rounded-xl p-2 text-gray-400 hover:text-white" aria-label="Close sidebar">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  </>
);

export default Sidebar;
