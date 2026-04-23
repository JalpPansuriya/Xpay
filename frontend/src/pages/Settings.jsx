import React, { useState } from 'react';
import { User, Shield, Bell, Palette, Sun, Moon, Monitor, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import toast from 'react-hot-toast';

const THEME_OPTIONS = [
  { key: 'light', label: 'Light', icon: Sun },
  { key: 'dark', label: 'Dark', icon: Moon },
  { key: 'auto', label: 'Auto', icon: Monitor },
];

const CURRENCY_OPTIONS = [
  { code: 'USD', label: 'USD ($)' },
  { code: 'INR', label: 'INR (₹)' },
  { code: 'EUR', label: 'EUR (€)' },
  { code: 'GBP', label: 'GBP (£)' },
];

const Settings = () => {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  // Local copies for "Apply Changes" pattern
  const [pendingTheme, setPendingTheme] = useState(theme);
  const [pendingCurrency, setPendingCurrency] = useState(currency);
  const [applying, setApplying] = useState(false);

  const hasChanges = pendingTheme !== theme || pendingCurrency !== currency;

  const handleApplyAppearance = async () => {
    setApplying(true);
    // Small delay for UX smoothness
    await new Promise(r => setTimeout(r, 400));
    setTheme(pendingTheme);
    setCurrency(pendingCurrency);
    setApplying(false);
    toast.success('Settings updated successfully!');
  };

  const handleSave = (section) => toast.success(`${section} settings saved!`);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary dark:text-text-dark-primary">Settings</h1>
          <p className="text-sm text-text-secondary dark:text-text-dark-secondary mt-1">Manage your account preferences</p>
        </div>

        <div className="space-y-5">
          {/* Profile Section */}
          <div className="card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">Profile Information</h3>
                <p className="text-xs text-text-secondary dark:text-text-dark-secondary">Update your account details</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={user?.avatar || `https://ui-avatars.com/api/?background=3861FB&color=fff&name=${user?.name}`}
                  alt={user?.name}
                  className="w-16 h-16 rounded-full"
                />
                <button className="btn-secondary text-xs">Change Avatar</button>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Full Name</label>
                <input type="text" defaultValue={user?.name} className="input" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Email</label>
                <input type="email" defaultValue={user?.email} className="input bg-surface-light dark:bg-surface-dark" placeholder="john@example.com" disabled />
                <p className="text-xs text-text-tertiary dark:text-text-dark-secondary mt-1">Email cannot be changed</p>
              </div>
              <button onClick={() => handleSave('Profile')} className="btn-primary">Save Changes</button>
            </div>
          </div>

          {/* Security Section */}
          <div className="card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">Security</h3>
                <p className="text-xs text-text-secondary dark:text-text-dark-secondary">Manage your security settings</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Current Password</label>
                <input type="password" className="input" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">New Password</label>
                <input type="password" className="input" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Confirm New Password</label>
                <input type="password" className="input" placeholder="••••••••" />
              </div>
              <div className="flex items-center justify-between p-4 bg-surface-light dark:bg-surface-dark-2 rounded-lg border border-border dark:border-border-dark">
                <div>
                  <p className="text-sm font-medium text-text-primary dark:text-text-dark-primary">Two-Factor Authentication</p>
                  <p className="text-xs text-text-secondary dark:text-text-dark-secondary">Add an extra layer of security</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-10 h-5 bg-gray-300 peer-checked:bg-primary-500 rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                </label>
              </div>
              <button onClick={() => handleSave('Security')} className="btn-primary">Update Security</button>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">Notifications</h3>
                <p className="text-xs text-text-secondary dark:text-text-dark-secondary">Manage notification preferences</p>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Transaction Alerts', desc: 'Get notified for all transactions' },
                { label: 'Price Alerts', desc: 'Crypto price movement notifications' },
                { label: 'Security Alerts', desc: 'Important security updates' },
                { label: 'Marketing Emails', desc: 'Promotional offers and updates' },
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-surface-light dark:bg-surface-dark-2 rounded-lg border border-border dark:border-border-dark">
                  <div>
                    <p className="text-sm font-medium text-text-primary dark:text-text-dark-primary">{item.label}</p>
                    <p className="text-xs text-text-secondary dark:text-text-dark-secondary">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={index < 3} className="sr-only peer" />
                    <div className="w-10 h-5 bg-gray-300 peer-checked:bg-primary-500 rounded-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                  </label>
                </div>
              ))}
              <button onClick={() => handleSave('Notification')} className="btn-primary mt-2">Save Preferences</button>
            </div>
          </div>

          {/* ═══ Appearance Section ═══ */}
          <div className="card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900 rounded-lg flex items-center justify-center">
                <Palette className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">Appearance</h3>
                <p className="text-xs text-text-secondary dark:text-text-dark-secondary">Customize your interface</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Theme Selector */}
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Theme</label>
                <div className="grid grid-cols-3 gap-2">
                  {THEME_OPTIONS.map(opt => {
                    const isActive = pendingTheme === opt.key;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => setPendingTheme(opt.key)}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${isActive
                            ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                            : 'bg-surface-light dark:bg-surface-dark-3 text-text-primary dark:text-text-dark-primary border-border dark:border-border-dark hover:bg-gray-100 dark:hover:bg-surface-dark-4'
                          }`}
                      >
                        <opt.icon className="w-3.5 h-3.5" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Currency Selector */}
              <div>
                <label className="block text-sm font-medium text-text-primary dark:text-text-dark-primary mb-1.5">Currency Display</label>
                <select
                  className="input"
                  value={pendingCurrency}
                  onChange={(e) => setPendingCurrency(e.target.value)}
                >
                  {CURRENCY_OPTIONS.map(c => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Apply Button */}
              <button
                onClick={handleApplyAppearance}
                disabled={applying || !hasChanges}
                className={`btn-primary w-full flex items-center justify-center gap-2 transition-all duration-200 ${!hasChanges ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
              >
                {applying
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Applying...</>
                  : 'Apply Changes'
                }
              </button>
              {hasChanges && (
                <p className="text-[10px] text-primary-500 text-center">You have unsaved changes</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
