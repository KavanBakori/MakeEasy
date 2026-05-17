import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  PenTool, 
  Target, 
  BookOpen, 
  Settings,
  PlusCircle,
  LogOut,
  Sparkles,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: CheckSquare, label: 'Today\'s Goals', path: '/goals' },
    { icon: BookOpen, label: 'Learning Log', path: '/blog' },
    { icon: Target, label: 'Long Term', path: '/long-term' },
    { icon: PenTool, label: 'Creative', path: '/creative' },
    // { icon: PlusCircle, label: 'Components', path: '/builder' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    window.location.reload();
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-black fill-black" />
          </div>
          <span className="text-xl font-bold tracking-tight">MakeEasy</span>
        </div>
        <button 
          onClick={() => setIsOpen(false)}
          className="lg:hidden p-2 hover:bg-white/5 rounded-xl text-secondary"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) => `
              flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group
              ${isActive 
                ? 'bg-white text-black font-semibold shadow-xl shadow-white/5' 
                : 'text-secondary hover:text-white hover:bg-white/5'}
            `}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[15px]">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[15px] font-medium">Lock Workspace</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-20 px-6 flex items-center justify-between bg-background/80 backdrop-blur-xl border-b border-border z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-black fill-black" />
          </div>
          <span className="font-bold tracking-tight">MakeEasy</span>
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-surface border border-border rounded-xl text-white"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 h-screen flex-col border-r border-border bg-surface/50 backdrop-blur-xl sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-80 bg-surface z-50 shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
