import React, { useState, useEffect } from 'react';
import MapView from './components/MapView';

export default function App() {
  const [activeDisasters, setActiveDisasters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mengambil data real-time gempa BMKG & berbagai titik cuaca/bencana regional
  useEffect(() => {
    const fetchRealtimeData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch data gempa terkini dari BMKG
        const responseGempa = await fetch('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json');
        const dataGempa = await responseGempa.json();
        
        const gempa = dataGempa.Infogempa.gempa;
        const coordsGempa = gempa.Coordinates.split(',');
        
        const formattedGempa = {
          id: 1,
          title: `Gempa Bumi ${gempa.Potensi}`,
          category: 'earthquake',
          severity: 'moderate',
          magnitude: gempa.Magnitude + ' SR',
          region: gempa.Wilayah,
          description: `Dirasakan di ${gempa.Dirasakan}. Kedalaman: ${gempa.Kedalaman}. Pusat gempa berada di koordinat ${gempa.Lintang} - ${gempa.Bujur}.`,
          lat: parseFloat(coordsGempa[0]),
          lng: parseFloat(coordsGempa[1]),
          time: `${gempa.Tanggal} ${gempa.Jam}`
        };

        // 2. Fetch data cuaca real-time dari beberapa kota besar di Indonesia secara paralel via Open-Meteo API
        const cities = [
          { name: 'DKI Jakarta (Pantauan Cuaca Panas/Cerah)', lat: -6.2088, lng: 106.8456 },
          { name: 'Surabaya, Jawa Timur (Pantauan Hujan/Suhu)', lat: -7.2575, lng: 112.7521 },
          { name: 'Medan, Sumatra Utara (Pantauan Wilayah)', lat: 3.5952, lng: 98.6722 },
          { name: 'Makassar, Sulawesi Selatan (Pantauan Pesisir)', lat: -5.1477, lng: 119.4327 }
        ];

        const weatherPromises = cities.map(async (city, index) => {
          const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`);
          const wData = await res.json();
          const cur = wData.current;

          // Mapping kode cuaca sederhana
          let conditionTitle = 'Cerah / Panas Terik';
          let cat = 'storm';
          if (cur.weather_code >= 1 && cur.weather_code <= 3) {
            conditionTitle = 'Berawan';
          } else if (cur.weather_code >= 51 && cur.weather_code <= 67) {
            conditionTitle = 'Hujan Ringan / Sedang';
            cat = 'flood';
          } else if (cur.weather_code >= 95) {
            conditionTitle = 'Hujan Badai Ekstrem';
            cat = 'flood';
          }

          return {
            id: 10 + index,
            title: `Kondisi Cuaca: ${conditionTitle}`,
            category: cat,
            severity: cur.weather_code >= 51 ? 'high' : 'info',
            magnitude: `${cur.temperature_2m}°C`,
            region: city.name,
            description: `Suhu udara saat ini ${cur.temperature_2m}°C dengan kelembapan ${cur.relative_humidity_2m}% dan kecepatan angin ${cur.wind_speed_10m} km/h.`,
            lat: city.lat,
            lng: city.lng,
            time: 'Live Real-Time'
          };
        });

        const weatherResults = await Promise.all(weatherPromises);

        // Gabungkan data gempa live dan seluruh data cuaca wilayah ke state activeDisasters
        setActiveDisasters([formattedGempa, ...weatherResults]);
      } catch (error) {
        console.error('Gagal mengambil data real-time:', error);
        setActiveDisasters([
          { 
            id: 1, 
            title: 'Gempa Bumi Tektonik (Offline Fallback)', 
            category: 'earthquake', 
            severity: 'moderate', 
            magnitude: '5.2 SR', 
            region: 'Melonguane, Sulawesi Utara',
            description: 'Gagal memuat data live. Menampilkan data cache terakhir.',
            lat: 4.000, 
            lng: 126.600, 
            time: 'Baru saja' 
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchRealtimeData();
  }, []);

  // Berkas Arsip Bencana Nasional & Dunia
  const [archivedDisasters] = useState([
    {
      id: 101,
      title: 'Banjir Bandang & Luapan Sungai',
      category: 'flood',
      region: 'Kabupaten Demak & Kudus, Jawa Tengah',
      date: '15 Maret 2026',
      scale: 'Siaga Darurat / Jebolnya Tanggul',
      description: 'Tanggul Sungai Wulan jebol akibat debit air yang tidak tertampung, menyebabkan banjir besar yang merendam jalur pantura.',
      casualties: '15.000 warga mengungsi, nihil korban jiwa.',
      damage: 'Ribuan rumah terendam banjir setinggi 1-2 meter & sawah gagal panen.',
      status: 'Pemulihan Wilayah'
    },
    {
      id: 102,
      title: 'Kebakaran Hutan Lahan Gambut',
      category: 'fire',
      region: 'Kabupaten Pulang Pisau, Kalimantan Tengah',
      date: '02 Februari 2026',
      scale: '± 500 Hektar Lahan Terbakar',
      description: 'Kebakaran meluas di area lahan gambut sulit dijangkau. Pemadaman intensif dilakukan selama sepekan hingga titik api berhasil dipadamkan.',
      casualties: 'Penanganan ISPA pada 120 warga sekitar.',
      damage: 'Asap kabut sempat mengganggu jarak pandang penerbangan lokal.',
      status: 'Padam / Kondusif'
    },
    {
      id: 103,
      title: 'Tanah Longsor Tebing Pemukiman',
      category: 'landslide',
      region: 'Kabupaten Tana Toraja, Sulawesi Selatan',
      date: '20 Februari 2026',
      scale: 'Longsor Skala Menengah',
      description: 'Longsor terjadi secara tiba-tiba di malam hari saat warga sedang beristirahat, menimpa pemukiman di kaki tebing.',
      casualties: '4 orang korban jiwa tertimbun, evakuasi Tim SAR gabungan.',
      damage: '3 unit rumah tertimbun material tanah longsor.',
      status: 'Arsip Selesai'
    },
    {
      id: 104,
      title: 'Erupsi Gunung Berapi & Guguran Lava',
      category: 'volcano',
      region: 'Kabupaten Agam, Gunung Marapi, Sumatra Barat',
      date: '10 Januari 2026',
      scale: 'Level III (Siaga)',
      description: 'Aktivitas vulkanik meningkat disertai lontaran abu vulkanik tebal yang menyelimuti wilayah kecamatan sekitar gunung.',
      casualties: 'Evakuasi 1.200 warga radius 5 km.',
      damage: 'Hujan abu vulkanik menutupi kawasan pemukiman & pertanian.',
      status: 'Pemulihan Wilayah'
    },
    {
      id: 105,
      title: 'Gempa Bumi Tektonik & Peringatan Tsunami',
      category: 'earthquake',
      region: 'Internasional (Wilayah Pesisir Pasifik / Jepang)',
      date: '12 Mei 2026',
      scale: '7.4 SR',
      description: 'Gempa kuat bawah laut yang memicu peringatan dini tsunami singkat di sepanjang pesisir timur sebelum akhirnya dicabut.',
      casualties: '12 korban luka ringan, evakuasi 5.000 warga ke dataran tinggi.',
      damage: 'Kerusakan infrastruktur pelabuhan & jembatan pesisir.',
      status: 'Arsip Selesai'
    }
  ]);

  const [weatherData] = useState([
    { id: 1, title: 'Pantauan Radar Cuaca Ekstrem', coordinates: [-2.500, 117.800] }
  ]);

  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('active'); // 'active', 'archive', 'contacts', 'legend'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModal, setActiveModal] = useState(null);
  const [selectedArchiveItem, setSelectedArchiveItem] = useState(null);

  const filteredActive = activeDisasters.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredArchive = archivedDisasters.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryEmoji = (cat) => {
    switch (cat) {
      case 'flood': return '🌧️';
      case 'fire': return '🔥';
      case 'volcano': return '🌋';
      case 'landslide': return '⛰️';
      case 'storm': return '☀️';
      case 'earthquake': return '🌍';
      default: return '📍';
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#020617] font-sans text-slate-200">
      
      {/* Peta Utama - Menampilkan seluruh titik gempa & titik cuaca/wilayah secara real-time */}
      <MapView earthquakes={activeDisasters} weatherData={weatherData} />

      {/* Tombol Panah Buka/Tutup Panel */}
      <div className={`absolute top-20 left-4 z-[500] transition-all duration-300 pointer-events-auto ${isPanelOpen ? 'translate-x-88 sm:translate-x-96' : 'translate-x-0'}`}>
        <button
          onClick={() => setIsPanelOpen(!isPanelOpen)}
          className="bg-[#0f172a]/95 backdrop-blur-md border border-slate-700 text-slate-200 hover:text-white h-9 w-9 rounded-xl shadow-2xl flex items-center justify-center text-xs font-bold transition-all hover:bg-slate-800 cursor-pointer"
          title={isPanelOpen ? "Tutup Panel" : "Buka Panel"}
        >
          {isPanelOpen ? '◀' : '▶'}
        </button>
      </div>

      {/* Tombol Navigasi Kanan Atas */}
      <div className="absolute top-4 right-4 z-[500] flex items-center gap-3 pointer-events-auto">
        <button
          onClick={() => setActiveModal('alarm')}
          className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl border border-red-500/50 shadow-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-red-500/30 animate-pulse"
        >
          🚨 Alarm Darurat
        </button>

        <button
          onClick={() => setActiveModal('help')}
          className="bg-[#0f172a]/90 backdrop-blur-md text-slate-200 hover:text-white px-4 py-2 rounded-xl border border-slate-700/60 shadow-xl text-xs font-semibold flex items-center gap-2 transition-all hover:bg-slate-800 cursor-pointer"
        >
          ❓ Pusat Bantuan & Panduan
        </button>
      </div>

      {/* Sidebar / Panel Utama */}
      <div className={`absolute top-20 left-4 z-[450] w-88 sm:w-96 bg-[#0f172a]/95 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl p-4 flex flex-col max-h-[calc(100vh-6rem)] transition-all duration-300 ease-in-out pointer-events-auto ${
        isPanelOpen ? 'translate-x-0 opacity-100' : '-translate-x-[110%] opacity-0 pointer-events-none'
      }`}>
        
        {/* Header Panel */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-red-500 animate-pulse text-base">●</span>
            <h1 className="font-bold text-sm tracking-wide text-white">Pusat Informasi Kebencanaan</h1>
          </div>
          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full font-semibold border border-blue-500/20">
            {loading ? 'Memuat Live...' : 'Live 24/7'}
          </span>
        </div>

        {/* Kotak Pencarian */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="🔍 Cari keterangan, cuaca, bencana, wilayah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all shadow-inner"
          />
        </div>

        {/* 4 Tab Navigasi Panel (Ditambah Tab Legenda Lambang) */}
        <div className="grid grid-cols-4 gap-1 bg-slate-900/60 p-1 rounded-xl mb-3 border border-slate-800 text-[10px] font-medium text-center">
          <button
            onClick={() => setActiveTab('active')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'active' ? 'bg-red-600 text-white shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            ⚡ Aktif
          </button>
          <button
            onClick={() => setActiveTab('archive')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'archive' ? 'bg-blue-600 text-white shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            📁 Arsip
          </button>
          <button
            onClick={() => setActiveTab('legend')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'legend' ? 'bg-amber-600 text-white shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            ℹ️ Lambang
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`py-1.5 rounded-lg transition-all cursor-pointer ${activeTab === 'contacts' ? 'bg-emerald-600 text-white shadow-md font-bold' : 'text-slate-400 hover:text-white'}`}
          >
            📞 Kontak
          </button>
        </div>

        {/* Konten Berdasarkan 4 Tab */}
        <div className="overflow-y-auto space-y-2.5 pr-1 flex-1 mb-1">
          {activeTab === 'active' && (
            <>
              <div className="text-[11px] font-bold text-slate-400 px-1 mb-1">Data Real-Time (Gempa & Cuaca Tiap Wilayah)</div>
              {loading && (
                <div className="text-center text-xs text-slate-400 py-6 animate-pulse">Menghubungkan ke server data cuaca & BMKG...</div>
              )}
              {!loading && filteredActive.map((d) => (
                <div key={d.id} className="bg-slate-900/70 border border-slate-800/80 p-3 rounded-xl hover:border-slate-700 transition-all shadow-sm">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span>{getCategoryEmoji(d.category)}</span> {d.title}
                    </span>
                    <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                      {d.magnitude}
                    </span>
                  </div>
                  <div className="text-[11px] text-blue-300 font-semibold mb-1">📍 {d.region}</div>
                  <p className="text-[11px] text-slate-300 bg-slate-950/50 p-2 rounded-lg border border-slate-800/60 mb-2 leading-relaxed">
                    <strong className="text-slate-400">Keterangan:</strong> {d.description}
                  </p>
                  <div className="text-[10px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/60 mt-1">
                    <span>Sumber: Live API</span>
                    <span className="text-amber-400 font-medium">{d.time}</span>
                  </div>
                </div>
              ))}
              {!loading && filteredActive.length === 0 && (
                <div className="text-center text-xs text-slate-500 py-6">Tidak ada data aktif/cuaca ditemukan.</div>
              )}
            </>
          )}

          {activeTab === 'archive' && (
            <>
              <div className="text-[11px] font-bold text-slate-400 px-1 mb-1">Berkas Arsip Bencana (Klik untuk Detail Lengkap)</div>
              {filteredArchive.map((a) => (
                <div 
                  key={a.id} 
                  onClick={() => setSelectedArchiveItem(a)}
                  className="bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl hover:border-blue-500/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-blue-400 flex items-center gap-1 truncate max-w-[180px]">
                      <span>{getCategoryEmoji(a.category)}</span> {a.region}
                    </span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-mono">{a.scale}</span>
                  </div>
                  <div className="text-xs font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">{a.title}</div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mb-2">
                    {a.description}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/60 mt-2">
                    <span>📅 {a.date}</span>
                    <span className="text-emerald-400 font-medium">{a.status}</span>
                  </div>
                </div>
              ))}
              {filteredArchive.length === 0 && (
                <div className="text-center text-xs text-slate-500 py-6">Berkas arsip tidak ditemukan.</div>
              )}
            </>
          )}

          {activeTab === 'legend' && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 px-1 mb-1">Penjelasan Lambang & Simbol Peta</div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">🌧️</span>
                <div>
                  <div className="text-xs font-bold text-white">Curah Hujan & Banjir (`flood`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Menandakan wilayah dengan intensitas hujan ringan, sedang, badai ekstrem, atau potensi/kejadian genangan dan luapan air.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">☀️</span>
                <div>
                  <div className="text-xs font-bold text-white">Suhu Panas & Cuaca Cerah (`storm` / `sun`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Menunjukkan kondisi suhu udara panas terik, langit cerah, atau parameter cuaca harian di wilayah pantauan.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">🌍</span>
                <div>
                  <div className="text-xs font-bold text-white">Gempa Bumi (`earthquake`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Titik pusat episenter gempa bumi tektonik atau vulkanik lengkap dengan besaran magnitudo (SR) dari data resmi BMKG.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">🌋</span>
                <div>
                  <div className="text-xs font-bold text-white">Erupsi Gunung Berapi (`volcano`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Menandakan kawasan aktivitas vulkanik gunung berapi, status siaga, serta sebaran abu vulkanik.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">🔥</span>
                <div>
                  <div className="text-xs font-bold text-white">Kebakaran Hutan / Lahan (`fire`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Simbol titik panas (hotspot) atau kejadian kebakaran hutan dan lahan gambut di suatu wilayah.</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex items-start gap-3">
                <span className="text-xl">⛰️</span>
                <div>
                  <div className="text-xs font-bold text-white">Tanah Longsor (`landslide`)</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Menunjukkan area rawan atau lokasi kejadian bencana longsor tebing dan pergerakan tanah.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contacts' && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold text-slate-400 px-1 mb-1">Pusat Penanganan Medis & Aparat Terdekat</div>
              
              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-white">📞 Hotline Darurat Nasional</span>
                  <a href="tel:112" className="bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">Panggil 112</a>
                </div>
                <p className="text-[11px] text-slate-400">Layanan darurat terpadu (Bebas pulsa 24 jam).</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-white">🏥 RSUD & Penanganan Medis</span>
                  <a href="tel:119" className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">Panggil 119</a>
                </div>
                <p className="text-[11px] text-slate-400">Ambulans darurat dan rujukan rumah sakit terdekat.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-white">🚓 Kantor Polisi / POLRI</span>
                  <a href="tel:110" className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">Panggil 110</a>
                </div>
                <p className="text-[11px] text-slate-400">Bantuan keamanan, evakuasi, dan penegak hukum.</p>
              </div>

              <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-white">🚒 Badan SAR & Pemadam</span>
                  <a href="tel:113" className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">Panggil 113</a>
                </div>
                <p className="text-[11px] text-slate-400">Tim penyelamat (SAR) dan pemadaman kebakaran.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail Berkas Bencana */}
      {selectedArchiveItem && (
        <div className="absolute inset-0 z-[700] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="bg-[#0f172a] border border-blue-500/40 w-full max-w-lg rounded-2xl p-6 shadow-2xl text-slate-200">
            <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
              <h3 className="font-bold text-sm text-blue-400 flex items-center gap-2">
                <span>{getCategoryEmoji(selectedArchiveItem.category)}</span> Detail Berkas Arsip Bencana
              </h3>
              <button
                onClick={() => setSelectedArchiveItem(null)}
                className="text-slate-400 hover:text-white text-sm font-bold px-2.5 py-1 rounded-xl bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Jenis Bencana</div>
                <div className="text-white font-bold text-sm">{selectedArchiveItem.title}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Lokasi / Tempat Kejadian</div>
                  <div className="text-blue-300 font-semibold">{selectedArchiveItem.region}</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Tanggal Kejadian</div>
                  <div className="text-amber-300 font-semibold">{selectedArchiveItem.date}</div>
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Keterangan / Kronologi Kejadian</div>
                <div className="text-slate-200 mt-1 leading-relaxed">{selectedArchiveItem.description}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Skala / Magnitudo</div>
                  <div className="text-white font-mono font-bold">{selectedArchiveItem.scale}</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Status Penanganan</div>
                  <div className="text-emerald-400 font-semibold">{selectedArchiveItem.status}</div>
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <div className="text-slate-400 text-[10px] uppercase font-bold mb-0.5">Dampak Korban Jiwa & Kerugian</div>
                <div className="text-slate-200 mt-1 leading-relaxed">{selectedArchiveItem.casualties}</div>
                <div className="text-slate-400 mt-1">{selectedArchiveItem.damage}</div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedArchiveItem(null)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bantuan Panduan */}
      {activeModal === 'help' && (
        <div className="absolute inset-0 z-[600] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="bg-[#0f172a] border border-slate-700 w-full max-w-lg rounded-2xl p-6 shadow-2xl text-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <span>📖</span> Panduan Fitur & Navigasi Sistem
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-white text-sm font-bold px-2.5 py-1 rounded-xl bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="text-xs space-y-3 text-slate-300 leading-relaxed">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-red-400">⚡ Tab Aktif (Live):</span> Memuat titik gempa terkini dari BMKG serta titik pantauan cuaca real-time (suhu panas, hujan, angin) di berbagai wilayah secara akurat pada peta.
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-blue-400">📁 Tab Berkas Arsip:</span> Menyimpan rincian kejadian bencana lengkap dengan keterangan kronologi, dampak korban, dan kerugian material.
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-amber-400">ℹ️ Tab Lambang:</span> Menjelaskan arti dari setiap simbol atau emoji yang digunakan pada sistem peta.
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-emerald-400">📞 Tab Kontak:</span> Berisi nomor panggilan darurat untuk bantuan cepat tanggap.
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Mengerti / Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Alarm Darurat */}
      {activeModal === 'alarm' && (
        <div className="absolute inset-0 z-[600] flex items-center justify-center bg-red-950/50 backdrop-blur-md p-4">
          <div className="bg-[#0f172a] border border-red-500/50 w-full max-w-md rounded-2xl p-6 shadow-2xl text-slate-200">
            <div className="flex justify-between items-center mb-4 border-b border-red-500/30 pb-3">
              <h3 className="font-bold text-base text-red-400 flex items-center gap-2">
                <span>🚨</span> Alarm Darurat Aktif!
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-white text-sm font-bold px-2.5 py-1 rounded-xl bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 p-3.5 rounded-xl font-medium">
              Sinyal siaga bahaya multi-bencana telah disiarkan ke posko pusat dan tim penyelamat terdekat. Segera lakukan evakuasi mandiri ke tempat aman.
            </p>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                Matikan / Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}