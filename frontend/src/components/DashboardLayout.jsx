import React, { useState } from 'react';
import Navbar from './Navbar';
import MarketStrip from './MarketStrip';
import SendModal from './SendModal';
import PageTransition from './PageTransition';

const DashboardLayout = ({ children }) => {
  const [sendModalOpen, setSendModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFD] dark:bg-[#0B0E11] transition-colors duration-200">
      <Navbar onOpenSend={() => setSendModalOpen(true)} />
      <MarketStrip />
      <main className="max-w-screen-xl mx-auto px-4 py-6">
        <PageTransition>
          {children}
        </PageTransition>
      </main>
      <SendModal isOpen={sendModalOpen} onClose={() => setSendModalOpen(false)} />
    </div>
  );
};

export default DashboardLayout;
