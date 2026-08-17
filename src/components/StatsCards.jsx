import React from 'react';
import { Flame, Activity, AlertTriangle, Globe2 } from 'lucide-react';

export default function StatsCards({ earthquakes, weatherData }) {
  const totalEq = earthquakes.length;
  const criticalEq = earthquakes.filter(e => e.severity === 'critical').length;
  const maxMag = earthquakes.length > 0 ? Math.max(...earthquakes.map(e => e.magnitude)).toFixed(1) : '0.0';
  const maxTemp = weatherData.length > 0 ? Math.max(...weatherData.map(w => w.temperature || 0)).toFixed(1) : '0';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-bmkg-card border border-bmkg-border p-4 rounded-xl shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold">Total Gempa (24j)</p>
          <p className="text-2xl font-bold font-mono text-white">{totalEq}</p>
        </div>
      </div>

      <div className="bg-bmkg-card border border-bmkg-border p-4 rounded-xl shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold">Gempa Kritis (Mag ≥6)</p>
          <p className="text-2xl font-bold font-mono text-white">{criticalEq}</p>
        </div>
      </div>

      <div className="bg-bmkg-card border border-bmkg-border p-4 rounded-xl shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
          <Flame className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold">Magnitudo Maksimum</p>
          <p className="text-2xl font-bold font-mono text-white">{maxMag} <span className="text-xs font-normal text-slate-400">SR</span></p>
        </div>
      </div>

      <div className="bg-bmkg-card border border-bmkg-border p-4 rounded-xl shadow-sm flex items-center gap-4">
        <div className="p-3 rounded-lg bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
          <Globe2 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-slate-400 uppercase font-semibold">Suhu Puncak Watchlist</p>
          <p className="text-2xl font-bold font-mono text-white">{maxTemp} <span className="text-xs font-normal text-slate-400">°C</span></p>
        </div>
      </div>
    </div>
  );
}