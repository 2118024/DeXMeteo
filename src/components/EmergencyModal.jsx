import React from 'react';
import { PhoneCall, ShieldAlert, X, Radio, AlertTriangle } from 'lucide-react';

export default function EmergencyModal({ isOpen, onClose, criticalEarthquakes }) {
  if (!isOpen) return null;

  const emergencyContacts = [
    { name: 'BNPB (Badan Nasional Penanggulangan Bencana)', number: '117', desc: 'Pusat Pengendalian Operasi (Pusdalops)' },
    { name: 'BASARNAS (Search and Rescue)', number: '115', desc: 'Evakuasi & Pertolongan Korban Bencana' },
    { name: 'BMKG (Peringatan Dini)', number: '(021) 4246321', desc: 'Informasi Resmi Gempa & Cuaca Ekstrem' },
    { name: 'Polisi / Darurat Nasional', number: '110', desc: 'Layanan Cepat Tanggap Darurat Kepolisian' },
    { name: 'Ambulans / Tenaga Medis', number: '118 atau 119', desc: 'Evakuasi Medis & Darurat Kesehatan' }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-bmkg-card border border-red-500/50 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-900 border border-slate-700 p-1.5 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="bg-red-600/20 border border-red-500 p-3 rounded-xl text-red-500 animate-pulse">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              Pusat Bantuan & Alarm Darurat
            </h2>
            <p className="text-xs text-slate-400">Kontak instansi resmi penanggulangan bencana</p>
          </div>
        </div>

        {/* Peringatan Alarm Jika Ada Gempa Kritis */}
        {criticalEarthquakes.length > 0 && (
          <div className="bg-red-950/60 border border-red-600 rounded-xl p-3 mb-4">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase mb-1">
              <AlertTriangle className="w-4 h-4 animate-bounce" /> Peringatan Dini: Gempa Kritis Terdeteksi!
            </div>
            <p className="text-xs text-slate-200">
              Sistem mendeteksi {criticalEarthquakes.length} gempa bumi berkekuatan tinggi (Magnitudo $\ge 6.0$). Harap waspada potensi gempa susulan dan ikuti arahan pihak berwajib.
            </p>
          </div>
        )}

        {/* Daftar Kontak */}
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar mb-4">
          {emergencyContacts.map((contact, index) => (
            <div key={index} className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold text-white">{contact.name}</h4>
                <p className="text-[11px] text-slate-400">{contact.desc}</p>
              </div>
              <a 
                href={`tel:${contact.number}`}
                className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 shrink-0 transition shadow-md"
              >
                <PhoneCall className="w-3.5 h-3.5" /> {contact.number}
              </a>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" /> Sinyal siaga darurat aktif terhubung dengan jaringan instansi.
        </div>
      </div>
    </div>
  );
}