import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Wallet, Send, ArrowDownToLine, CreditCard, History, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Wallet', icon: Wallet, path: '/wallet' },
    { name: 'Send', icon: Send, path: '/send' },
    { name: 'Receive', icon: ArrowDownToLine, path: '/receive' },
    { name: 'Cards', icon: CreditCard, path: '/cards' },
    { name: 'Transactions', icon: History, path: '/transactions' },
    { name: 'Settings', icon: Settings, path: '/settings' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-64 glass border-r border-white/10 p-6 flex flex-col">
      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
          <Wallet className="w-6 h-6" />
        </div>
        <span className="text-2xl font-bold gradient-text">XPay</span>
      </Link>

      {/* User Info */}
      <div className="glass-hover rounded-xl p-4 mb-6">
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || 'https://ui-avatars.com/api/?background=6366f1&color=fff&name=' + user?.name}
            alt={user?.name}
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-4 py-3 rounded-xl glass-hover text-gray-300 hover:text-white transition-colors"
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 rounded-xl glass-hover text-red-400 hover:text-red-300 transition-colors mt-4"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Logout</span>
      </button>
    </div>
  );
};

export default Sidebar;
