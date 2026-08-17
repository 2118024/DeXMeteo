import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function MapView({ earthquakes = [], weatherData = [], layers = {} }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const tileLayerRef = useRef(null);
  const labelsLayerRef = useRef(null);
  
  const [mapType, setMapType] = useState('satellite');

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([-2.5489, 118.0149], 5);

      mapInstanceRef.current = map;

      const markerGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markerGroup;

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Inisialisasi Google Satellite + Label Nama Tempat
      const satLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        maxZoom: 21,
        maxNativeZoom: 20,
        attribution: '&copy; Google Maps'
      });
      satLayer.addTo(map);
      tileLayerRef.current = satLayer;

      // Layer  tempat / kota dari Google Maps
      const labelLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=h&x={x}&y={y}&z={z}', {
        maxZoom: 21,
        maxNativeZoom: 20,
        pane: 'overlayPane'
      });
      labelLayer.addTo(map);
      labelsLayerRef.current = labelLayer;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleMapTypeChange = (type) => {
    setMapType(type);
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    if (labelsLayerRef.current) {
      map.removeLayer(labelsLayerRef.current);
    }

    if (type === 'satellite') {
      tileLayerRef.current = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
        maxZoom: 21,
        maxNativeZoom: 20,
      }).addTo(map);

      labelsLayerRef.current = L.tileLayer('https://mt1.google.com/vt/lyrs=h&x={x}&y={y}&z={z}', {
        maxZoom: 21,
        maxNativeZoom: 20,
      }).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{x}/{y}/{z}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  };

  // Render Marker Berbagai Jenis Bencana Beserta Keterangan
  useEffect(() => {
    const markerGroup = markersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!markerGroup || !map) return;

    markerGroup.clearLayers();

    earthquakes.forEach((eq) => {
      const lat = eq.lat || (eq.coordinates && eq.coordinates[0]);
      const lng = eq.lng || (eq.coordinates && eq.coordinates[1]);
      if (!lat || !lng) return;

      let color = '#3ba7ff';
      let iconEmoji = '⚠️';

      if (eq.category === 'flood') {
        color = '#0284c7';
        iconEmoji = '🌊';
      } else if (eq.category === 'fire') {
        color = '#ea580c';
        iconEmoji = '🔥';
      } else if (eq.category === 'volcano') {
        color = '#dc2626';
        iconEmoji = '🌋';
      } else if (eq.category === 'landslide') {
        color = '#b45309';
        iconEmoji = '⛰️';
      } else if (eq.category === 'storm') {
        color = '#8b5cf6';
        iconEmoji = '🌀';
      } else {
        color = eq.severity === 'critical' ? '#ff3b3b' : '#ffb020';
        iconEmoji = '🌍';
      }

      const size = 30;

      const customIcon = L.divIcon({
        className: 'custom-disaster-icon',
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: ${size}px; height: ${size}px;">
            <div style="position: absolute; width: 100%; height: 100%; background-color: ${color}; border-radius: 50%; opacity: 0.5; animation: ping 1.5s infinite;"></div>
            <div style="width: 26px; height: 26px; background-color: #0f172a; border: 2px solid ${color}; border-radius: 50%; box-shadow: 0 0 12px ${color}; z-index: 2; display: flex; align-items: center; justify-content: center; font-size: 12px;">${iconEmoji}</div>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });

      const marker = L.marker([lat, lng], { icon: customIcon });
      marker.bindPopup(`
        <div style="font-family: sans-serif; color: #1e293b; padding: 8px; min-width: 210px; max-width: 260px;">
          <div style="font-weight: 700; color: #0f172a; font-size: 13px; margin-bottom: 4px; display: flex; align-items: center; gap: 5px;">
            <span>${iconEmoji}</span> <span>${eq.title}</span>
          </div>
          <div style="font-size: 12px; font-weight: bold; color: #334155; margin-bottom: 4px;">📍 ${eq.region || 'Wilayah Terdeteksi'}</div>
          <div style="font-size: 11px; color: #475569; margin-bottom: 6px; line-height: 1.3;">${eq.description || 'Tidak ada keterangan tambahan.'}</div>
          <div style="font-size: 11px; margin-bottom: 2px;">Status: <b style="color: ${color};">${eq.magnitude || '-'}</b></div>
          <div style="font-size: 10px; color: #64748b; margin-top: 4px; padding-top: 4px; border-top: 1px solid #e2e8f0;">
            Waktu: ${eq.time || 'Baru saja'}
          </div>
        </div>
      `);
      markerGroup.addLayer(marker);
    });

    weatherData.forEach((item) => {
      if (!item.coordinates || item.coordinates.length !== 2) return;

      const customIcon = L.divIcon({
        className: 'custom-weather-icon',
        html: `
          <div style="background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(6px); color: #38bdf8; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 20px; border: 1.5px solid rgba(56, 189, 248, 0.5); box-shadow: 0 4px 15px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 5px; white-space: nowrap;">
            <span>🌤️</span>
            <span>${item.title}</span>
          </div>
        `,
        iconSize: [80, 28],
        iconAnchor: [40, 14]
      });

      const marker = L.marker(item.coordinates, { icon: customIcon });
      markerGroup.addLayer(marker);
    });
  }, [earthquakes, weatherData]);

  const handleResetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([-2.5489, 118.0149], 5, { animate: true });
    }
  };

  return (
    <div className="relative w-full h-full bg-[#05070d]">
      <div ref={mapContainerRef} className="w-full h-full z-0 absolute inset-0" />

      {/* Kontrol Pilihan Peta */}
      <div className="absolute top-4 left-4 z-[400] flex bg-[#0f172a]/95 backdrop-blur-md p-1 rounded-xl border border-slate-700 shadow-2xl">
        <button
          onClick={() => handleMapTypeChange('satellite')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            mapType === 'satellite'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          🛰️ Satelit Langsung
        </button>
        <button
          onClick={() => handleMapTypeChange('dark')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            mapType === 'dark'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          🌙 Dark Mode
        </button>
      </div>

      {/* Tombol Reset Kamera */}
      <div className="absolute top-4 right-4 z-[400]">
        <button
          onClick={handleResetView}
          className="bg-[#0f172a]/95 backdrop-blur-md text-slate-200 hover:text-white px-3.5 py-2 rounded-xl border border-slate-700 shadow-2xl text-xs font-semibold flex items-center gap-2 transition-all hover:bg-slate-800"
        >
          🗺️ Reset Wilayah
        </button>
      </div>
    </div>
  );
}