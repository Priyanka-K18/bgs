import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CameraMonitor = () => {
  const videoRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [stream, setStream] = useState(null);
  const [warning, setWarning] = useState(null); 
  const inactivityTimerRef = useRef(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setStream(mediaStream);
      setIsActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Simulate Inactivity Check loop
      inactivityTimerRef.current = setInterval(() => {
        // Simple simulation: occasionally trigger a warning
        if (Math.random() < 0.1) {
          setWarning('inactivity');
          setTimeout(() => setWarning(null), 5000);
        }
      }, 10000);

    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
    setIsActive(false);
    setWarning(null);
    if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
  };

  useEffect(() => {
    if (isActive && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [isActive, stream]);

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (inactivityTimerRef.current) clearInterval(inactivityTimerRef.current);
    };
  }, [stream]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`glass-card p-6 border-t-4 transition-all duration-500 overflow-hidden relative ${isActive ? 'border-safegreen-500 shadow-[0_0_25px_rgba(16,185,129,0.4)] ring-2 ring-safegreen-500/50' : 'border-gray-300'}`}
    >
      
      <div className="flex justify-between items-center mb-5 relative z-10">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-display font-bold text-gray-800">
            🎥 Continuous Monitor
          </h3>
          {isActive ? (
             <span className="flex items-center gap-2 text-[10px] font-bold text-safegreen-700 bg-safegreen-50 px-2 py-1 rounded-full uppercase tracking-wider ring-1 ring-safegreen-200">
               <span className="w-2 h-2 bg-safegreen-500 rounded-full animate-pulse"></span> Monitoring Active
             </span>
          ) : (
             <span className="flex items-center gap-2 text-[10px] font-bold text-danger-700 bg-danger-50 px-2 py-1 rounded-full uppercase tracking-wider ring-1 ring-danger-200">
               <span className="w-2 h-2 bg-danger-500 rounded-full"></span> Monitoring Stopped
             </span>
          )}
        </div>
        
        <button 
          onClick={isActive ? stopCamera : startCamera}
          className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-sm ${isActive ? 'bg-danger-100 text-danger-700 hover:bg-danger-200' : 'bg-health-600 text-white hover:bg-health-700'}`}
        >
          {isActive ? 'Stop Camera Monitoring' : 'Start Camera Monitoring'}
        </button>
      </div>

      <div className="relative w-full h-56 bg-gray-900 rounded-xl overflow-hidden shadow-inner">
        {isActive ? (
          <motion.video 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover transform -scale-x-100"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 bg-gray-800/50">
             <span className="text-5xl mb-3 opacity-50">📷</span>
             <p className="text-sm font-medium tracking-wide">Camera Feed Offline</p>
          </div>
        )}

        <AnimatePresence>
          {warning && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-danger-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-white z-20 border-4 border-danger-500"
            >
              <h4 className="text-3xl font-display font-bold uppercase tracking-widest animate-bounce mb-2">No movement detected ⚠️</h4>
              <p className="font-medium text-danger-100 text-lg">Inactivity Warning! Please verify patient status.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default CameraMonitor;
