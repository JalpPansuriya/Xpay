import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet, Shield, Zap, Globe, ArrowRight,
  CreditCard, BarChart3, Users, ArrowUpRight
} from 'lucide-react';

const Landing = () => {
  const features = [
    { icon: Shield, title: 'Bank-Grade Security', desc: 'Military-grade encryption and 2FA protection for all your assets and transactions.' },
    { icon: Zap, title: 'Instant Transfers', desc: 'Send and receive crypto instantly with zero fees across the XPay network.' },
    { icon: CreditCard, title: 'Crypto Debit Cards', desc: 'Spend your crypto anywhere with virtual and physical debit cards.' },
    { icon: BarChart3, title: 'Live Market Data', desc: 'Real-time prices, charts, and portfolio tracking at your fingertips.' },
    { icon: Globe, title: 'Multi-Currency', desc: 'Support for BTC, ETH, USDT, INR and more currencies coming soon.' },
    { icon: Users, title: 'P2P Transactions', desc: 'Send crypto directly to other users with just an email address.' },
  ];

  const stats = [
    { value: '$50B+', label: 'Trading Volume' },
    { value: '10M+', label: 'Users Worldwide' },
    { value: '100+', label: 'Countries' },
    { value: '99.9%', label: 'Uptime' },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Nav */}
      <nav className="border-b border-border sticky top-0 z-50 bg-white/95 backdrop-blur-sm">
        <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-xl font-bold text-text-primary">XPay</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Login</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-screen-xl mx-auto px-4 py-20 lg:py-28">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-primary-50 rounded-full text-primary-500 text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            The Future of Crypto Payments
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text-primary leading-tight">
            Buy, Sell & Manage
            <span className="text-primary-500"> Crypto</span> Effortlessly
          </h1>
          <p className="text-lg text-text-secondary mt-6 max-w-xl mx-auto">
            Join millions of users on the most trusted crypto platform. Send, receive, and manage your digital assets with ease.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link to="/register" className="btn-primary px-7 py-3.5 text-base flex items-center gap-2">
              Start Trading
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary px-7 py-3.5 text-base">
              View Markets
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-border bg-surface-light">
        <div className="max-w-screen-xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <p className="text-2xl lg:text-3xl font-bold text-text-primary">{stat.value}</p>
                <p className="text-sm text-text-secondary mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-screen-xl mx-auto px-4 py-16 lg:py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-text-primary">Why Choose XPay?</h2>
          <p className="text-text-secondary mt-3 max-w-md mx-auto">Everything you need to manage your crypto assets in one platform.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, idx) => (
            <div key={idx} className="card hover:shadow-md transition-shadow group">
              <div className="w-11 h-11 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-500 transition-colors">
                <feature.icon className="w-5 h-5 text-primary-500 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-base font-semibold text-text-primary mb-2">{feature.title}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-500 text-white">
        <div className="max-w-screen-xl mx-auto px-4 py-16 lg:py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-white/80 mb-8 max-w-md mx-auto">Create your free account in minutes and start managing your crypto portfolio.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-500 px-8 py-3.5 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
            Create Free Account
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface-light">
        <div className="max-w-screen-xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-500 rounded-md flex items-center justify-center">
              <Wallet className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold text-text-primary">XPay</span>
          </div>
          <p className="text-xs text-text-secondary">© 2024 XPay. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
