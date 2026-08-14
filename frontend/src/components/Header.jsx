import React from 'react';
import { Menu } from 'lucide-react';

const Header = ({ onMenuClick }) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-dashboard-border bg-dashboard-bg/80 backdrop-blur-2xl">
      <div className="flex min-h-16 items-center px-4 sm:px-6">
        <button
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-dashboard-border bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="ml-4 font-bold text-white tracking-tight">SafeGuard AI</div>
      </div>
    </header>
  );
};

export default Header;
