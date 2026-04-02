import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import LiveMapTracker from '../components/LiveMapTracker';
import CameraMonitor from '../components/CameraMonitor';
import DispatchTracker from '../components/DispatchTracker';
import ReminderManager from '../components/ReminderManager';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const CaregiverDashboard = () => {
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
  const [assessments, setAssessments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [liveLocation, setLiveLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  const targetElderId = user?.patientEmails?.length ? user.patientEmails[0] : null;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assRes, altRes] = await Promise.all([
          axios.get('http://localhost:5000/api/assessments', { headers: { Authorization: `Bearer ${user.token}` } }),
          axios.get('http://localhost:5000/api/alerts', { headers: { Authorization: `Bearer ${user.token}` } })
        ]);
        setAssessments(assRes.data);
        setAlerts(altRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  useEffect(() => {
    if (socket) {
      socket.on('new-alert', (alertData) => setAlerts(prev => [alertData, ...prev]));
      socket.on('location-update', (locData) => setLiveLocation(locData));
      socket.on('voice-message', (msgData) => setAlerts(prev => [{ activityType: 'Voice Message', description: `User says: "${msgData.messageText}"`, createdAt: msgData.timestamp }, ...prev]));
      socket.on('reminder-completed', (remData) => setAlerts(prev => [{ activityType: 'Medication', description: `User completed routine: ${remData.title}` }, ...prev]));
      
      return () => {
        socket.off('new-alert');
        socket.off('location-update');
        socket.off('voice-message');
        socket.off('reminder-completed');
      };
    }
  }, [socket]);

  const chartData = {
    labels: assessments.map(a => new Date(a.createdAt).toLocaleDateString()),
    datasets: [{
      label: 'Cognitive Test Score',
      data: assessments.map(a => a.score),
      borderColor: '#0ea5e9',
      backgroundColor: 'rgba(14, 165, 233, 0.2)',
      tension: 0.3,
      fill: true,
      borderWidth: 3,
      pointBackgroundColor: '#0284c7',
      pointRadius: 5,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, max: 4, grid: { borderDash: [5, 5] } }, x: { grid: { display: false } } }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in relative z-20">
      
      <DispatchTracker />

      <div className="flex justify-between items-center bg-white/60 p-5 rounded-2xl shadow-sm border border-white">
        <div>
          <h2 className="text-3xl font-display font-bold text-gray-800 tracking-tight">Active Monitoring Overview</h2>
          <p className="text-gray-500 font-medium mt-1">Status for <span className="font-bold text-health-600">Patient #{targetElderId?.slice(-4) || '---'}</span></p>
        </div>
        <div className="flex gap-3">
           {alerts.length > 0 && alerts[0].activityType.includes('Panic') ? (
              <span className="animate-pulse bg-danger-100 text-danger-700 px-4 py-2 rounded-xl font-bold text-sm ring-1 ring-danger-300 flex items-center gap-2">
                 <span className="w-3 h-3 bg-danger-500 rounded-full"></span> Danger Active
              </span>
           ) : (
              <span className="bg-safegreen-50 text-safegreen-700 px-4 py-2 rounded-xl font-bold text-sm ring-1 ring-safegreen-200 flex items-center gap-2">
                 <span className="w-3 h-3 bg-safegreen-500 rounded-full"></span> Safe & Stable
              </span>
           )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-xl font-bold text-gray-400 animate-pulse">Synchronizing metrics...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* L: Patient Status Panel */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="glass-card p-6 border-t-4 border-health-500 group relative overflow-hidden">
               <h3 className="text-lg font-display font-bold text-gray-800 mb-4 flex items-center gap-2">
                 🧠 Cognitive Trends
               </h3>
               <div className="w-full h-48 relative z-10">
                 {assessments.length > 0 ? <Line options={chartOptions} data={chartData} /> : <p className="text-gray-400 text-xs italic flex h-full items-center justify-center font-medium">No assessments recorded.</p>}
               </div>
            </div>
            
            <ReminderManager />
          </div>

          {/* C: Live Map Region */}
          <div className="lg:col-span-5 flex flex-col gap-6">
             <LiveMapTracker />
          </div>

          {/* R: Alerts + Camera Feed */}
          <div className="lg:col-span-4 flex flex-col gap-6">
             <CameraMonitor />

             <div className="glass-card p-6 flex flex-col flex-1 h-full min-h-[400px] max-h-[500px] border-t-4 border-orange-400">
               <div className="flex justify-between items-center mb-4">
                 <h3 className="text-xl font-display font-bold text-gray-800 flex items-center gap-2">
                    🔔 Activity Stream
                 </h3>
                 <span className="bg-gray-100 text-gray-700 text-[10px] px-2 py-1 rounded font-bold">{alerts.length} Total</span>
               </div>
               
               <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                  {alerts.length > 0 ? alerts.map((alert, idx) => {
                    const isPanic = alert.activityType.includes('Panic');
                    const isMessage = alert.activityType.includes('Message');
                    return (
                      <div key={idx} className={`relative p-4 rounded-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md border-l-4 bg-white/80 backdrop-blur-sm ${
                        isPanic ? 'border-danger-500 shadow-sm' : isMessage ? 'border-health-500' : 'border-yellow-400'
                      }`}>
                         <div className="flex justify-between items-start mb-1">
                            <span className={`font-bold text-xs tracking-wide ${isPanic ? 'text-danger-700' : isMessage ? 'text-health-700' : 'text-yellow-700'}`}>
                              {alert.activityType.toUpperCase()}
                            </span>
                            <span className="text-[10px] font-bold text-gray-400">
                              {new Date(alert.createdAt || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                         </div>
                         <p className="text-gray-700 text-sm leading-snug">{alert.description}</p>
                      </div>
                    )
                  }) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60 mt-10">
                      <span className="text-4xl mb-2">💤</span>
                      <p className="text-xs font-medium">No recent activity detected.</p>
                    </div>
                  )}
               </div>
             </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default CaregiverDashboard;
