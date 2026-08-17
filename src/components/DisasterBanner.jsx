import React from 'react';
import { AlertTriangle, ShieldAlert, PhoneCall } from 'lucide-react';

export default function DisasterBanner({ criticalEvents, onOpenEmergency }) {
  if (!criticalEvents || criticalEvents.length === 0) return null;

  return (
    <div className="bg-red-600 border-b-2 border-red-400 text-white px-4 py-3 shadow-lg animate-pulse relative z-40">
      <div className="max-w-[1700px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg shrink-0">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-xs md:text-sm">
              <AlertTriangle className="w-4 h-4" /> Peringatan Dini: Bencana Dahsyat / Gempa Kritis Terdeteksi!
            </div>
            <p className="text-xs text-red-100">
              Sistem mendeteksi {criticalEvents.length} kejadian dengan tingkat bahaya tinggi (Magnitudo $\ge 6.0$). Harap evakuasi ke tempat aman.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:block text-right text-[11px] font-mono text-red-100">
            {criticalEvents.map((e, idx) => (
              <div key={idx}>&bull; {e.title} (Mag: {e.magnitude} SR)</div>
            ))}
          </div>
          <button 
            onClick={onOpenEmergency}
            className="bg-white hover:bg-red-50 text-red-700 font-bold px-4 py-2 rounded-lg text-xs shadow-md transition flex items-center gap-1.5 uppercase"
          >
            <PhoneCall className="w-4 h-4" /> Buka Pusat Bantuan & Evakuasi
          </button>
        </div>
      </div>
    </div>
  );
}