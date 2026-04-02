import React, { useContext, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const PanicButton = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const handlePanic = () => {
    if (!window.confirm("Are you sure you want to send an emergency alert?")) return;
    
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => sendAlert(position.coords.latitude, position.coords.longitude),
        error => {
          console.error("Location error:", error);
          sendAlert(); // Send without location if denied
        }
      );
    } else {
      sendAlert();
    }
  };

  const sendAlert = async (lat = null, lng = null) => {
    try {
      await axios.post('http://localhost:5000/api/alerts', {
        activityType: 'Panic Alert',
        description: 'User triggered panic button!',
        latitude: lat,
        longitude: lng
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Emergency alert sent to your caregiver.');
    } catch (err) {
      console.error(err);
      alert('Failed to send alert.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handlePanic}
      disabled={loading}
      className={`font-bold py-6 px-4 rounded-xl shadow-md text-2xl transition transform hover:scale-105 active:scale-95 flex flex-col items-center justify-center h-48 ${
        loading ? 'bg-red-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'
      }`}
    >
      <span className="text-5xl mb-4">🚨</span>
      {loading ? 'Sending...' : 'Panic / Help'}
    </button>
  );
};

export default PanicButton;
