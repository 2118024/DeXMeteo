import React from 'react';
import { Activity, RefreshCw, ShieldAlert, PhoneCall } from 'lucide-react';

export default function Navbar({ lastUpdated, onRefresh, isMock, onOpenEmergency, hasCritical }) {
  return (
    <header className="bg-bmkg-dark border-b border-bmkg-border text-white px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 shadow-md">
      <div className="flex items-center gap-3">
        <div className="bg-sky-600 p-2 rounded-lg text-white shadow-inner animate-pulse">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-wider uppercase text-sky-400 flex items-center gap-2">
            Global Disaster Monitor 
            <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded font-normal">Command Center</span>
          </h1>
          <p className="text-xs text-slate-400">Pusat Informasi & Peringatan Dini Bencana Real-Time</p>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-3 text-xs">
        {/* Tombol Panggilan Darurat / Bantuan */}
        <button
          onClick={onOpenEmergency}
          className={`px-3.5 py-2 rounded-lg font-bold flex items-center gap-2 transition shadow-md ${
            hasCritical 
              ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse border border-red-400' 
              : 'bg-slate-800 hover:bg-slate-700 text-red-400 border border-slate-700'
          }`}
        >
          <PhoneCall className="w-4 h-4" />
          <span>Pusat Bantuan & Alarm</span>
        </button>

        {isMock && (
          <span className="hidden lg:flex bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Mode Simulasi Cuaca
          </span>
        )}

        <div className="text-right hidden sm:block">
          <p className="text-slate-400">Sinkronisasi:</p>
          <p className="font-mono font-medium text-slate-200">{lastUpdated.toLocaleTimeString()}</p>
        </div>

        <button 
          onClick={onRefresh}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-2 rounded-lg flex items-center gap-2 transition text-slate-200"
          title="Muat Ulang Data"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden md:inline">Refresh</span>
        </button>
      </div>
    </header>
  );
}