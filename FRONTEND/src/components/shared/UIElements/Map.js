import React, { useRef, useEffect } from 'react';
import './Map.css';

const Map = (props) => {
  const mapRef = useRef();
  const { center, zoom } = props;

  useEffect(() => {
    if (!window.L) {
      console.error('Leaflet not loaded');
      return;
    }

    // Check if center coordinates exist
    if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng)) {
      console.warn('Map: No valid coordinates provided, using fallback coordinates');
      return;
    }

    // Create map instance
    const map = window.L.map(mapRef.current).setView([center.lat, center.lng], zoom);

    // Add OpenStreetMap tiles
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Create custom marker icon
    const customIcon = window.L.divIcon({
      className: 'custom-marker',
      html: '<div style="background: #667eea; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    // Add marker with custom icon
    window.L.marker([center.lat, center.lng], { icon: customIcon }).addTo(map);

    // Cleanup function
    return () => {
      if (map) {
        map.remove();
      }
    };
  }, [center, zoom]);

  // Show message if no coordinates are available
  if (!center || !Number.isFinite(center.lat) || !Number.isFinite(center.lng)) {
    return (
      <div className="map-error">
        <p>Location coordinates not available</p>
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className={`map ${props.className}`}
      style={props.style}
    ></div>
  );
};

export default Map;
