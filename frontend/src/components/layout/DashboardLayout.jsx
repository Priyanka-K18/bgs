import React, { useContext } from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const DashboardLayout = ({ children }) => {
  const { user } = useContext(AuthContext);

  // If not authenticated (like login/register), don't show the dashboard shell, but keep the calm background
  if (!user) {
    return (
      <div className="min-h-screen bg-med-pattern flex items-center justify-center p-4">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex overflow-hidden bg-gray-900">
      {/* Home Dashboard Background */}
      <motion.div 
        animate={{ scale: [1.05, 1.1, 1.05], opacity: [0.3, 0.4, 0.3], rotate: [0, 1, 0] }}
        transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -inset-10 bg-cover bg-center mix-blend-overlay z-0"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900/90 via-health-900/80 to-gray-900/90 mix-blend-multiply z-0"></div>

      <div className="relative z-10 flex w-full">
        <Sidebar />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <TopNav />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent p-4 md:p-8">
            <div className="max-w-7xl mx-auto animate-fade-in pb-24">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
