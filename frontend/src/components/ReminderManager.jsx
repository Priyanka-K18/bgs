import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const ReminderManager = () => {
  const { user } = useContext(AuthContext);
  const [reminders, setReminders] = useState([]);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Medicine');
  const [time, setTime] = useState('');

  const targetElderId = user?.patientEmails?.length ? user.patientEmails[0] : null;

  const fetchReminders = async () => {
    try {
      const { data } = await axios.get(`http://localhost:5000/api/reminders?elderId=${targetElderId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setReminders(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (targetElderId) fetchReminders();
  }, [targetElderId]);

  const handleSetReminder = async (e) => {
    e.preventDefault();
    try {
      // Need to convert 'time' (HH:MM string) into a Date object for today/tomorrow
      const scheduledTime = new Date();
      const [h, m] = time.split(':');
      scheduledTime.setHours(h, m, 0);

      if (scheduledTime < new Date()) {
        scheduledTime.setDate(scheduledTime.getDate() + 1); // schedule for tomorrow
      }

      await axios.post('http://localhost:5000/api/reminders', {
        title, type, scheduledTime, elderId: targetElderId
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      toast.success('Reminder scheduled successfully!');
      setTitle('');
      setTime('');
      fetchReminders();
    } catch (err) {
      console.error(err);
      toast.error('Failed to schedule reminder');
    }
  };

  return (
    <div className="glass-card p-6 border-t-4 border-health-400">
      <h3 className="text-xl font-display font-bold text-gray-800 mb-4 flex items-center gap-2">
        ⏰ Routine Scheduler
      </h3>

      <form onSubmit={handleSetReminder} className="flex flex-col gap-4 mb-6 bg-white/50 p-4 rounded-xl border border-gray-100">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Title</label>
          <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Morning Pills" className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-health-400" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-health-400">
              <option>Medicine</option>
              <option>Meal</option>
              <option>Other</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Time</label>
            <input required type="time" value={time} onChange={e => setTime(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-health-400" />
          </div>
        </div>
        <button type="submit" className="w-full bg-health-600 hover:bg-health-700 text-white font-bold py-2 rounded-lg transition-colors">
          Schedule Routine
        </button>
      </form>

      <div className="space-y-3">
        <h4 className="font-bold text-gray-600 text-sm">Upcoming Schedule</h4>
        {reminders.filter(r => !r.isTaken).length === 0 && <p className="text-sm text-gray-400 italic">No scheduled routines pending.</p>}
        {reminders.filter(r => !r.isTaken).map(r => (
           <div key={r._id} className="p-3 bg-white border border-gray-100 rounded-lg flex justify-between items-center shadow-sm">
             <div>
               <p className="font-bold text-gray-800 text-sm">{r.title}</p>
               <p className="text-xs text-gray-500">{new Date(r.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {r.type}</p>
             </div>
             <span className="text-xs font-bold bg-yellow-100 text-yellow-700 px-2 py-1 rounded">Pending</span>
           </div>
        ))}
      </div>
    </div>
  );
};

export default ReminderManager;
