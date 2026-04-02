import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { SoundContext } from '../context/SoundContext';
import { toast } from 'react-hot-toast';

const ReminderAlerts = () => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const { playBeep } = useContext(SoundContext);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/reminders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setReminders(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchReminders();
  }, [user]);

  useEffect(() => {
    if (socket) {
      socket.on('new-reminder', (newReminder) => {
        setReminders(prev => [...prev, newReminder].sort((a,b) => new Date(a.scheduledTime) - new Date(b.scheduledTime)));
        playBeep();
        toast(`New Routine Added: ${newReminder.title}`, { icon: '⏰' });
      });

      return () => socket.off('new-reminder');
    }
  }, [socket, playBeep]);

  // Check periodically if an alarm is active (past its scheduled time but not taken)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      reminders.forEach(r => {
        if (!r.isTaken && new Date(r.scheduledTime) < now) {
           playBeep();
           toast.error(`MISSING ROUTINE: ${r.title}`, { duration: parseInt("10000") });
        }
      });
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [reminders, playBeep]);

  const handleMarkTaken = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/reminders/${id}/take`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setReminders(prev => prev.filter(r => r._id !== id));
      toast.success('Great job! Marked as completed.', { icon: '🎉' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to update routine.');
    }
  };

  const pending = reminders.filter(r => !r.isTaken);

  if (pending.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {pending.map(r => {
        const isOverdue = new Date(r.scheduledTime) < new Date();
        return (
          <div key={r._id} className={`p-6 rounded-3xl flex justify-between items-center transform transition-all shadow-md group ${isOverdue ? 'bg-danger-50 border-2 border-danger-500 animate-pulse' : 'glass-card'}`}>
            <div className="flex items-center gap-4">
              <span className="text-4xl">{r.type === 'Medicine' ? '💊' : r.type === 'Meal' ? '🍽️' : '📋'}</span>
              <div>
                <h4 className={`text-2xl font-bold font-display ${isOverdue ? 'text-danger-800' : 'text-gray-800'}`}>
                  {r.title}
                </h4>
                <p className={`font-medium ${isOverdue ? 'text-danger-600 font-bold' : 'text-gray-500'}`}>
                  {isOverdue ? 'OVERDUE SINCE' : 'Scheduled for'}: {new Date(r.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => handleMarkTaken(r._id)}
              className="bg-health-500 hover:bg-health-600 text-white font-bold py-4 px-8 rounded-xl shadow-md transition-transform hover:scale-105 active:scale-95 text-lg"
            >
              Mark Done ✓
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ReminderAlerts;
