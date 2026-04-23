import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import PrivateRoute from './components/PrivateRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Markets from './pages/Markets';
import AssetDetail from './pages/AssetDetail';
import Portfolio from './pages/Wallet';
import Receive from './pages/Receive';
import Transactions from './pages/Transactions';
import Cards from './pages/Cards';
import Settings from './pages/Settings';

const ToasterWithTheme = () => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: isDark ? '#1E2329' : '#FFFFFF',
          color: isDark ? '#EAECEF' : '#222531',
          border: `1px solid ${isDark ? '#2B3139' : '#EFF2F5'}`,
          borderRadius: '8px',
          fontSize: '14px',
          boxShadow: isDark
            ? '0 4px 12px rgba(0,0,0,0.3)'
            : '0 4px 12px rgba(0,0,0,0.08)',
        },
        success: {
          iconTheme: { primary: '#16C784', secondary: isDark ? '#1E2329' : '#FFFFFF' },
        },
        error: {
          iconTheme: { primary: '#EA3943', secondary: isDark ? '#1E2329' : '#FFFFFF' },
        },
      }}
    />
  );
};

function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private Routes */}
              <Route path="/markets" element={<PrivateRoute><Markets /></PrivateRoute>} />
              <Route path="/markets/:symbol" element={<PrivateRoute><AssetDetail /></PrivateRoute>} />
              <Route path="/portfolio" element={<PrivateRoute><Portfolio /></PrivateRoute>} />
              <Route path="/transactions" element={<PrivateRoute><Transactions /></PrivateRoute>} />
              <Route path="/receive" element={<PrivateRoute><Receive /></PrivateRoute>} />
              <Route path="/cards" element={<PrivateRoute><Cards /></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />

              {/* Redirects */}
              <Route path="/dashboard" element={<Navigate to="/markets" replace />} />
              <Route path="/wallet" element={<Navigate to="/portfolio" replace />} />
              <Route path="/send" element={<Navigate to="/markets" replace />} />
            </Routes>

            <ToasterWithTheme />
          </Router>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
}

export default App;
