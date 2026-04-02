import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SoundContext } from '../context/SoundContext';
import { motion, AnimatePresence } from 'framer-motion';

const EmergencySOS = () => {
  const { user } = useContext(AuthContext);
  const { playSiren } = useContext(SoundContext);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const SosIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );

  const FallIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );

  const triggerSOS = async (isFall = false) => {
    if (!isFall && !window.confirm("Are you sure you want to trigger an Emergency SOS?")) return;
    
    setLoading(true);
    playSiren(); // Play sound immediately

    const sendRequest = async (lat, lng) => {
      try {
        await axios.post('http://localhost:5000/api/alerts/emergency', {
          message: isFall ? 'AUTOMATIC FALL DETECTION TRIGGERED!' : 'MANUAL SOS TRIGGERED!',
          latitude: lat,
          longitude: lng
        }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        setShowModal(true);
        setTimeout(() => setShowModal(false), 8000);

      } catch (err) {
        console.error("SOS Error:", err);
        alert('Failed to send SOS! Call emergency services directly.');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => sendRequest(pos.coords.latitude, pos.coords.longitude),
        () => sendRequest() 
      );
    } else {
      sendRequest();
    }
  };

  return (
    <>
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-danger-900/40 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-white p-12 rounded-3xl shadow-float max-w-lg w-full text-center border-4 border-danger-500 relative overflow-hidden"
            >
               <div className="absolute top-0 right-0 w-32 h-32 bg-danger-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
               <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
               
               <span className="text-6xl animate-bounce block mb-4">🚑</span>
               <h2 className="text-4xl font-display font-extrabold text-danger-600 tracking-tight leading-tight mb-4">Emergency Alert Sent!</h2>
               <p className="text-xl text-gray-700 font-medium">Please stay calm. Help is on the way and your caregiver has been notified.</p>
               <div className="mt-8">
                 <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 8 }}
                      className="bg-danger-500 h-full"
                    />
                 </div>
                 <p className="text-xs text-gray-400 mt-2 font-bold uppercase tracking-widest">Dispatch in progress</p>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
        <button 
          onClick={() => triggerSOS(true)} 
          disabled={loading}
          className="flex items-center bg-white hover:bg-orange-50 disabled:bg-gray-100 text-orange-600 font-bold py-3 px-6 rounded-full shadow-float transition-all transform hover:scale-105 active:scale-95 border-2 border-orange-200"
        >
          <FallIcon />
          Simulate Fall
        </button>

        <button 
          onClick={() => triggerSOS(false)} 
          disabled={loading}
          className="relative group bg-gradient-to-tr from-danger-600 to-danger-500 hover:from-danger-700 hover:to-danger-600 disabled:from-danger-400 text-white font-extrabold flex flex-col items-center justify-center w-24 h-24 rounded-full shadow-[0_0_30px_rgba(239,68,68,0.6)] transition-all transform hover:scale-110 active:scale-95"
        >
          {/* Pulsing Backing ring */}
          <div className="absolute inset-0 rounded-full border-4 border-danger-500 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] opacity-50"></div>
          <SosIcon />
          <span className="text-sm mt-1 uppercase tracking-widest block font-display">SOS</span>
        </button>
      </div>
    </>
  );
};

export default EmergencySOS;
