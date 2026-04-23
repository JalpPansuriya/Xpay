import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Wallet, Send, ArrowDownToLine,
  CreditCard, History, Settings, LogOut, Search, Menu, X, ChevronDown, BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { name: 'Markets', path: '/markets', icon: BarChart3 },
  { name: 'Portfolio', path: '/portfolio', icon: Wallet },
  { name: 'Transactions', path: '/transactions', icon: History },
  { name: 'Receive', path: '/receive', icon: ArrowDownToLine },
  { name: 'Cards', path: '/cards', icon: CreditCard },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const Navbar = ({ onOpenSend }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-[#111827] border-b border-[#EFF2F5] dark:border-[#1F2937] transition-colors duration-200">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-1">
            <Link to="/markets" className="flex items-center gap-2 mr-6">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <Wallet className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="text-xl font-bold text-text-primary dark:text-white">XPay</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive(link.path)
                    ? 'text-primary-500'
                    : 'text-text-secondary dark:text-text-dark-secondary hover:text-text-primary dark:hover:text-white hover:bg-gray-50 dark:hover:bg-[#1F2937]'
                    }`}
                >
                  {link.name}
                  {/* Animated underline */}
                  {isActive(link.path) && (
                    <motion.div
                      layoutId="navUnderline"
                      className="absolute -bottom-[1px] left-2 right-2 h-[2px] bg-primary-500 rounded-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                </Link>
              ))}
            </div>
          </div>

          {/* Right: Search + User */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-48 pl-9 pr-3 py-2 text-sm rounded-lg border border-[#EFF2F5] dark:border-[#1F2937] bg-[#F8FAFD] dark:bg-[#0B0E11]
                           placeholder:text-text-tertiary text-text-primary dark:text-white
                           focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
                           focus:w-64 transition-all duration-200"
              />
            </div>

            {/* Send Button */}
            <motion.button
              onClick={onOpenSend}
              whileHover={{ y: -1, brightness: 1.1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-primary-500 text-white hover:bg-primary-600 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </motion.button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2937] transition-colors"
              >
                <img
                  src={user?.avatar || `https://ui-avatars.com/api/?background=3861FB&color=fff&name=${user?.name}&size=32`}
                  alt={user?.name}
                  className="w-7 h-7 rounded-full"
                />
                <span className="hidden sm:block text-sm font-medium text-text-primary dark:text-white truncate max-w-[100px]">
                  {user?.name}
                </span>
                <motion.div animate={{ rotate: userMenuOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className="w-3.5 h-3.5 text-text-tertiary" />
                </motion.div>
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-[#1E2329] rounded-lg border border-[#EFF2F5] dark:border-[#1F2937] shadow-lg z-50 py-1 origin-top-right"
                    >
                      <div className="px-4 py-3 border-b border-[#EFF2F5] dark:border-[#1F2937]">
                        <p className="text-sm font-semibold text-text-primary dark:text-white">{user?.name}</p>
                        <p className="text-xs text-text-secondary dark:text-text-dark-secondary truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/settings"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-text-secondary dark:text-text-dark-secondary hover:bg-[#F8FAFD] dark:hover:bg-[#171924] transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-down hover:bg-down-light dark:hover:bg-down/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#1F2937] text-text-secondary dark:text-text-dark-secondary"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="lg:hidden border-t border-[#EFF2F5] dark:border-[#1F2937] bg-white dark:bg-[#111827] overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive(link.path)
                    ? 'text-primary-500 bg-primary-50 dark:bg-primary-500/10'
                    : 'text-text-secondary dark:text-text-dark-secondary hover:text-text-primary dark:hover:text-white hover:bg-[#F8FAFD] dark:hover:bg-[#1F2937]'
                    }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.name}
                </Link>
              ))}
              <button
                onClick={() => { setMobileOpen(false); onOpenSend?.(); }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/10 w-full transition-colors"
              >
                <Send className="w-4 h-4" />
                Send Crypto
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
