import React, { useEffect, useState, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { motion, AnimatePresence } from 'framer-motion';

const DispatchTracker = () => {
  const socket = useContext(SocketContext);
  const [dispatchStatus, setDispatchStatus] = useState(null);

  useEffect(() => {
    if (socket) {
      socket.on('dispatch-status', (data) => {
        setDispatchStatus(data);
        if (data.status === 'Arrived') {
          setTimeout(() => setDispatchStatus(null), 10000); // Clear after 10s of arrival
        }
      });
      
      // If an SOS is fired from Elder Dashboard, start a 'Processing' state immediately if not caught by socket
      socket.on('new-alert', (alertData) => {
        if (alertData.activityType === 'Panic Alert') {
          setDispatchStatus({ status: 'Processing', message: 'Alert received. Locating nearest dispatch.' });
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('dispatch-status');
        socket.off('new-alert');
      }
    };
  }, [socket]);

  if (!dispatchStatus) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-lg"
      >
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-float border-2 border-danger-500 overflow-hidden">
          <div className="bg-danger-600 text-white p-3 font-display font-bold flex justify-between items-center text-sm">
            <span className="flex items-center gap-2">
              <span className="animate-ping w-2 h-2 bg-white rounded-full"></span> 
              EMERGENCY DISPATCH ACTIVE
            </span>
            <span className="bg-danger-800 px-2 py-0.5 rounded text-xs">UNIT #402</span>
          </div>

          <div className="p-6">
            <h4 className="text-gray-800 font-bold mb-1">{dispatchStatus.message}</h4>
            
            <div className="mt-4 flex items-center justify-between text-xs font-bold text-gray-500 relative">
              
              {/* Progress Line */}
              <div className="absolute top-3 left-0 w-full h-1 bg-gray-200 -z-10 rounded-full"></div>
              
              <div className="flex flex-col items-center">
                 <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 text-white shadow-sm transition-colors ${dispatchStatus.status === 'Processing' || dispatchStatus.status === 'Dispatched' || dispatchStatus.status === 'Arrived' ? 'bg-health-500' : 'bg-gray-300'}`}>✓</div>
                 Processing
              </div>
              <div className="flex flex-col items-center">
                 <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 text-white shadow-sm transition-colors ${dispatchStatus.status === 'Dispatched' || dispatchStatus.status === 'Arrived' ? 'bg-health-500' : 'bg-gray-300'}`}>🚑</div>
                 Dispatched
              </div>
              <div className="flex flex-col items-center">
                 <div className={`w-6 h-6 rounded-full flex items-center justify-center mb-1 text-white shadow-sm transition-colors ${dispatchStatus.status === 'Arrived' ? 'bg-safegreen-500' : 'bg-gray-300'}`}>🏥</div>
                 Arrived
              </div>

            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default DispatchTracker;
