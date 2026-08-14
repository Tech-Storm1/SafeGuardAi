import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, Settings, ShieldCheck, X, UserPlus, FileText, BookOpen, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { name: 'School Dashboard', path: '/school', icon: GraduationCap, end: true },
  { name: 'Link Student', path: '/school/link-student', icon: UserPlus },
  { name: 'Submit Report', path: '/school/submit-report', icon: FileText },
  { name: 'Upload Marks', path: '/school/submit-marks', icon: BookOpen },
  { name: 'Chat', path: '/school/chat', icon: MessageCircle },
  { name: 'Settings', path: '/school/settings', icon: Settings },
];

const SidebarContent = ({ onNavigate }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    ['access', 'refresh', 'role', 'profile_id', 'username'].forEach((key) => localStorage.removeItem(key));
    navigate('/login');
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col text-white">
      <div className="p-5">
        <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 via-purple-500 to-secondary-500 shadow-glow-soft">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight">SafeGuard AI</h1>
            <p className="text-xs font-medium text-dark-400">School Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500/18 text-white shadow-glow-soft ring-1 ring-primary-400/25'
                    : 'text-dark-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="school-active-pill" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-secondary-300" />}
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${isActive ? 'bg-secondary-400/15 text-secondary-300' : 'bg-white/5 text-dark-400 group-hover:text-secondary-300'}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4">
        <div className="mb-3 rounded-2xl border border-secondary-400/20 bg-secondary-500/10 p-4">
          <div className="flex items-center gap-2 text-secondary-300">
            <ShieldCheck className="h-4 w-4" />
            <p className="text-sm font-bold">School Safety Hub</p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-dark-400">Share academic and behavior updates securely with parents.</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-danger-300 transition hover:bg-danger-500/10 hover:text-danger-200"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

const SchoolSidebar = ({ isOpen = false, onClose }) => (
  <>
    <aside className="hidden h-screen w-72 shrink-0 border-r border-white/10 bg-surface-900/90 backdrop-blur-2xl lg:block">
      <SidebarContent />
    </aside>

    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-40 bg-surface-950/70 backdrop-blur-md lg:hidden" />
          <motion.aside initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: 'spring', damping: 28, stiffness: 240 }} className="fixed inset-y-0 left-0 z-50 w-80 max-w-[88vw] border-r border-white/10 bg-surface-900 shadow-soft lg:hidden">
            <button onClick={onClose} className="absolute right-4 top-4 rounded-xl p-2 text-dark-300 transition hover:bg-white/10 hover:text-white" aria-label="Close sidebar">
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  </>
);

export default SchoolSidebar;
