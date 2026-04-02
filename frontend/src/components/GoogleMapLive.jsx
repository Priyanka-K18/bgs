import React from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const center = {
  lat: 40.7128, // Default to NY or user's last known loc
  lng: -74.0060
};

const GoogleMapLive = ({ location }) => {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY"
  });

  const activeCenter = location && location.latitude ? { lat: location.latitude, lng: location.longitude } : center;

  return isLoaded ? (
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={activeCenter}
        zoom={15}
      >
        <Marker position={activeCenter} />
      </GoogleMap>
  ) : <div className="flex items-center justify-center bg-gray-200 h-full w-full text-gray-500 font-bold">Loading Live Map...</div>;
};

export default React.memo(GoogleMapLive);
