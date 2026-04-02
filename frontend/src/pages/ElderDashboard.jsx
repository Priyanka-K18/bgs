import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import EmergencySOS from '../components/EmergencySOS';
import VoiceMessaging from '../components/VoiceMessaging';
import ReminderAlerts from '../components/ReminderAlerts';
import CameraMonitor from '../components/CameraMonitor';
import LiveMapTracker from '../components/LiveMapTracker';
import axios from 'axios';

const ElderDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = React.useRef(null);

  const startTracking = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    if (isTracking) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      setIsTracking(false);
      return;
    }
    setIsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          await axios.post('http://localhost:5000/api/location', {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude
          }, {
            headers: { Authorization: `Bearer ${user.token}` }
          });
        } catch (err) {
          console.error("Failed syncing location", err);
        }
      },
      (err) => console.error(err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );
  };

  const handleStartTest = () => navigate('/test');

  const handleMissedRoutine = async (routineType) => {
    try {
      await axios.post('http://localhost:5000/api/alerts', {
        activityType: routineType,
        description: `User reported missing: ${routineType}`
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert(`We have logged that you missed your ${routineType.split(' ')[1]}. Caregiver notified.`);
    } catch (err) {
      console.error(err);
      alert('Failed to log routine.');
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in relative">
      <EmergencySOS />
      
      <div className="glass-card p-10 mt-6 bg-gradient-to-r from-health-500 to-health-600 text-white rounded-3xl shadow-float border-none">
        <h2 className="text-5xl font-extrabold font-display mb-3 tracking-tight">Good Morning, {user.name.split(' ')[0]}!</h2>
        <p className="text-xl text-health-100 font-medium">Your Caregiver is actively monitoring your dashboard. How are you today?</p>
      </div>

      {/* Routine Alerts Pop Here */}
      <ReminderAlerts />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
        
        {/* Daily Connect Card */}
        <button 
          onClick={handleStartTest}
          className="glass-card p-10 flex flex-col items-center justify-center text-center transform transition-all duration-300 hover:scale-[1.02] hover:shadow-float group border-t-4 border-health-400"
        >
          <div className="w-24 h-24 bg-health-50 rounded-full flex items-center justify-center mb-6 group-hover:bg-health-100 transition-colors ring-4 ring-health-100 shadow-inner">
             <span className="text-5xl">🧠</span>
          </div>
          <h3 className="text-3xl font-display font-bold text-gray-800 mb-2">Daily Check-In</h3>
          <p className="text-gray-500 font-medium text-lg">Tap here to begin your morning cognitive connect.</p>
        </button>
        
        {/* Voice Messaging Card */}
        <VoiceMessaging />

      </div>

      <div className="mt-4 glass-card p-8 border-t-4 border-orange-400">
        <h3 className="text-2xl font-bold font-display text-gray-800 mb-6 flex items-center gap-3">
          <span className="text-2xl">📝</span> Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <button 
            onClick={() => handleMissedRoutine('Missed Medication')} 
            className="flex flex-col items-center justify-center gap-3 bg-white hover:bg-orange-50 text-orange-700 font-bold py-6 px-6 rounded-2xl border-2 border-orange-200 transition-all shadow-sm hover:shadow-md hover:-translate-y-1 text-lg"
          >
            <span className="text-4xl bg-orange-100 p-3 rounded-full">💊</span>
            Missed Medicine?
          </button>
          <button 
            onClick={() => handleMissedRoutine('Missed Meal')} 
            className="flex flex-col items-center justify-center gap-3 bg-white hover:bg-yellow-50 text-yellow-700 font-bold py-6 px-6 rounded-2xl border-2 border-yellow-200 transition-all shadow-sm hover:shadow-md hover:-translate-y-1 text-lg"
          >
            <span className="text-4xl bg-yellow-100 p-3 rounded-full">🍽️</span>
            Missed Meal?
          </button>
          
          <button 
            onClick={startTracking} 
            className={`flex flex-col items-center justify-center gap-3 font-bold py-6 px-6 rounded-2xl border-2 transition-all shadow-sm hover:shadow-md hover:-translate-y-1 text-lg
              ${isTracking 
                ? 'bg-safegreen-50 text-safegreen-700 border-safegreen-200 hover:bg-safegreen-100 ring-4 ring-safegreen-100/50' 
                : 'bg-white hover:bg-health-50 text-health-700 border-health-200'}
            `}
          >
           <span className={`text-4xl p-3 rounded-full ${isTracking ? 'bg-safegreen-200' : 'bg-health-100'}`}>📍</span>
           {isTracking ? 'Tracking Active - Stop' : 'Share Location Continuously'}
          </button>
        </div>
      </div>

      {/* New Section: Map & Camera for Elder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4 pb-8">
        <div className="h-full min-h-[400px]">
          <LiveMapTracker internalSimulateSos={false} />
        </div>
        <div className="h-full">
          <CameraMonitor />
        </div>
      </div>

    </div>
  );
};

export default ElderDashboard;
