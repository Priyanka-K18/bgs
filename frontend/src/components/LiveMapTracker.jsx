import React, { useState, useEffect, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default icons for Vite
const defaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const emergencyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

// Component to handle smooth panning when location state changes
const LocationUpdater = ({ location }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([location.lat, location.lng], map.getZoom(), { animate: true, duration: 1.5 });
  }, [location, map]);
  return null;
};

const LiveMapTracker = ({ internalSimulateSos = false }) => {
  const socket = useContext(SocketContext);
  const [location, setLocation] = useState({ lat: 40.7128, lng: -74.0060 }); // Default
  const [isSosActive, setIsSosActive] = useState(internalSimulateSos);

  useEffect(() => {
    // Continuously fetch location natively
    const interval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            err => console.warn("LiveMap GPS Err: ", err)
        );
      }
    }, 5000);

    // Initial fetch to jump map immediately
    if (navigator.geolocation) {
       navigator.geolocation.getCurrentPosition(pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }));
    }

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('location-update', (locData) => {
        if(locData.latitude) setLocation({ lat: locData.latitude, lng: locData.longitude });
      });
      socket.on('new-alert', (alert) => {
        if (alert.activityType === 'Panic Alert') setIsSosActive(true);
      });
      socket.on('dispatch-status', (data) => {
        if (data.status === 'Arrived') setTimeout(() => setIsSosActive(false), 10000);
      });

      return () => {
        socket.off('location-update');
        socket.off('new-alert');
        socket.off('dispatch-status');
      };
    }
  }, [socket]);

  return (
    <div className="glass-card p-6 border-t-4 border-health-500 h-full flex flex-col relative overflow-hidden">
      
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-display font-bold text-gray-800 flex items-center gap-2">
          🗺️ Live Map Tracking System
        </h3>
        <span className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded border shadow-sm ${isSosActive ? 'bg-danger-100 text-danger-700 border-danger-200' : 'bg-safegreen-50 text-safegreen-700 border-safegreen-200'}`}>
          <span className={`w-3 h-3 rounded-full ${isSosActive ? 'bg-danger-600 animate-ping' : 'bg-safegreen-500 animate-pulse'}`}></span> 
          {isSosActive ? 'SOS CRITICAL LOCATION' : 'Live Tracking ON'}
        </span>
      </div>

      <div className={`flex-1 w-full min-h-[400px] h-[400px] rounded-2xl overflow-hidden shadow-inner transition-colors duration-500 relative z-10 ${isSosActive ? 'border-4 border-danger-500 ring-4 ring-danger-500/20' : 'border border-gray-200'}`}>
         <MapContainer 
            center={[location.lat, location.lng]} 
            zoom={15} 
            zoomControl={false}
            style={{ height: '100%', width: '100%', background: '#242f3e' }}
         >
            {/* Utilize CartoDB Dark Matter tiles perfectly matching the modern medical thematic aesthetic */}
            <TileLayer
               url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
               attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            <Marker position={[location.lat, location.lng]} icon={isSosActive ? emergencyIcon : defaultIcon} />
            <LocationUpdater location={location} />
         </MapContainer>
      </div>
      
      {/* Red Pulse Overlay if SOS active */}
      {isSosActive && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            className="absolute inset-0 bg-danger-500 pointer-events-none animate-pulse mix-blend-multiply z-20" 
          />
      )}
    </div>
  );
};

export default LiveMapTracker;
