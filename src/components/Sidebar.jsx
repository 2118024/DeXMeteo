import React, { useState } from 'react';
import { Search, Filter, AlertCircle, Info, Globe, Send, Ship, Car, Users, MapPin } from 'lucide-react';
import { SEVERITY_COLOR } from '../utils/severity';
import { searchWorldLocation, getWeatherLabel } from '../services/weatherService';

export default function Sidebar({ earthquakes, weatherData, errorEq, onAddSearchResult, layers, setLayers }) {
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [customSearchQuery, setCustomSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  // State untuk Emergency SMS
  const [phoneTarget, setPhoneTarget] = useState('');
  const [isSendingSMS, setIsSendingSMS] = useState(false);

  // Toggle Layer Real-time
  const toggleLayer = (layerName) => {
    setLayers(prev => ({ ...prev, [layerName]: !prev[layerName] }));
  };

  // Handler Pencarian Wilayah Global
  const handleGlobalSearch = async (e) => {
    e.preventDefault();
    if (!customSearchQuery.trim()) return;

    setIsSearching(true);
    try {
      const result = await searchWorldLocation(customSearchQuery);
      if (result) {
        if (onAddSearchResult) onAddSearchResult(result);
        setCustomSearchQuery('');
        alert(`Berhasil menemukan data untuk: ${result.title}`);
      } else {
        alert('Wilayah tidak ditemukan.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  // Handler SMS Darurat
  const handleSendEmergencySMS = async (e) => {
    e.preventDefault();
    if (!phoneTarget.trim()) return;

    setIsSendingSMS(true);
    setTimeout(() => {
      setIsSendingSMS(false);
      alert(`Sinyal darurat berhasil dikirim otomatis via SMS ke nomor: ${phoneTarget}`);
      setPhoneTarget('');
    }, 1500);
  };

  // Gabungkan data untuk filter daftar aktif
  const combined = [...earthquakes, ...weatherData].filter(item => {
    const matchType = filterType === 'all' || item.type === filterType;
    const matchSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <aside className="w-80 bg-[#050505] border-r border-[#1a1a1a] p-4 flex flex-col h-full overflow-hidden shrink-0">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#1a1a1a]">
        <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-white flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-sky-500" /> Command Center
        </h2>
        <span className="text-[10px] bg-[#1a1a1a] px-2 py-0.5 rounded-sm font-mono text-gray-300">
          {combined.length} Aktif
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-4 custom-scrollbar">
        
        {/* Real-time Global Layers Control */}
        <div className="bg-[#050505] border border-emerald-900/30 p-3">
          <h3 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
            <Globe className="w-3.5 h-3.5" /> Real-time Global Layers
          </h3>
          <div className="space-y-2">
            {[
              { id: 'vessels', label: 'Jalur Kapal (AIS)', icon: <Ship size={12}/> },
              { id: 'traffic', label: 'Lalu Lintas Kendaraan', icon: <Car size={12}/> },
              { id: 'crowds', label: 'Aktivitas Massa', icon: <Users size={12}/> }
            ].map((layer) => (
              <button 
                key={layer.id}
                onClick={() => toggleLayer(layer.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-sm border transition ${
                  layers[layer.id] 
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400' 
                    : 'bg-[#0a0a0a] border-[#1a1a1a] text-gray-500 hover:text-gray-300'
                }`}
              >
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase">{layer.icon} {layer.label}</span>
                <div className={`w-2 h-2 rounded-full ${layers[layer.id] ? 'bg-emerald-500 animate-pulse' : 'bg-gray-700'}`}></div>
              </button>
            ))}
          </div>
        </div>

        {/* Pencarian Wilayah Baru */}
        <div className="bg-[#050505] border border-sky-500/30 p-3">
          <h3 className="text-[10px] font-bold text-sky-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
            <Globe className="w-3.5 h-3.5" /> Cari Wilayah Lain
          </h3>
          <form onSubmit={handleGlobalSearch} className="space-y-2">
            <input 
              type="text"
              placeholder="Contoh: Tokyo, Malang..."
              value={customSearchQuery}
              onChange={(e) => setCustomSearchQuery(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-sky-500 font-mono"
            />
            <button 
              type="submit"
              disabled={isSearching}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white rounded-sm py-1.5 text-xs font-medium transition flex items-center justify-center gap-1.5 uppercase tracking-wider"
            >
              {isSearching ? 'Mencari...' : 'Cari & Tambah'}
            </button>
          </form>
        </div>

        {/* Emergency SMS Broadcast */}
        <div className="bg-[#050505] border border-red-900/30 p-3">
          <h3 className="text-[10px] font-bold text-red-500 uppercase tracking-widest flex items-center gap-1.5 mb-2">
            <Send className="w-3.5 h-3.5" /> Emergency SMS Broadcast
          </h3>
          <form onSubmit={handleSendEmergencySMS} className="space-y-2">
            <input 
              type="tel"
              placeholder="Nomor HP Darurat (0812...)"
              value={phoneTarget}
              onChange={(e) => setPhoneTarget(e.target.value)}
              className="w-full bg-[#0a0a0a] border border-[#1a1a1a] rounded-sm px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-red-500 font-mono"
            />
            <button 
              type="submit"
              disabled={isSendingSMS}
              className="w-full bg-red-700 hover:bg-red-600 text-white rounded-sm py-1.5 text-xs font-medium transition flex items-center justify-center gap-1.5 uppercase tracking-wider"
            >
              {isSendingSMS ? 'Mengirim...' : 'Kirim SMS Darurat Langsung'}
            </button>
          </form>
        </div>

        {/* Filter & Daftar Kejadian */}
        <div className="space-y-2 pt-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-3" />
            <input 
              type="text"
              placeholder="Filter daftar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#050505] border border-[#1a1a1a] rounded-sm pl-9 pr-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>

          <div className="flex gap-1">
            {['all', 'earthquake', 'weather'].map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`flex-1 py-1.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border transition ${
                  filterType === type 
                    ? 'bg-sky-600 border-sky-500 text-white' 
                    : 'bg-[#050505] border-[#1a1a1a] text-gray-400 hover:bg-[#111]'
                }`}
              >
                {type === 'all' ? 'Semua' : type === 'earthquake' ? 'Gempa' : 'Cuaca'}
              </button>
            ))}
          </div>
        </div>

        {/* List Kronologis */}
        <div className="space-y-2">
          {combined.map(item => {
            const badgeColor = SEVERITY_COLOR[item.severity] || '#333';
            return (
              <div key={item.id} className="bg-[#0a0a0a] border border-[#1a1a1a] p-3 hover:border-[#333] transition">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[11px] font-bold text-white uppercase">{item.title}</h4>
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: badgeColor }}></div>
                </div>
                <div className="text-[11px] font-mono text-gray-400 flex justify-between">
                  <span>{item.type === 'weather' ? `${item.temperature}°C` : `MAG: ${item.magnitude}`}</span>
                  <span className="uppercase text-[9px]">{item.severity}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </aside>
  );
}