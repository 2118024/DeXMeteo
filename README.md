# Global Disaster Monitor — Command Center

Dashboard pemantauan bencana global real-time: gempa bumi (USGS) dan suhu ekstrem (OpenWeatherMap), ditampilkan di peta interaktif bergaya *command center*.

## Struktur Proyek

```
disaster-dashboard/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx        # header + status live/last-updated
│   │   ├── Sidebar.jsx       # search, filter kategori, daftar kronologis
│   │   ├── StatsCards.jsx    # kartu ringkasan (total, terbesar, terpanas, kritis)
│   │   └── MapView.jsx       # peta Leaflet + marker + popup
│   ├── services/
│   │   ├── earthquakeService.js  # fetch + normalisasi data USGS
│   │   └── weatherService.js     # fetch OpenWeatherMap + fallback mock
│   ├── hooks/
│   │   └── useDisasterData.js    # polling independen per sumber data
│   ├── utils/
│   │   └── severity.js       # logika severity terpusat (dipakai map + list + stats)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env.example
├── tailwind.config.js
├── vite.config.js
└── package.json
```

## Instalasi

```bash
cd disaster-dashboard
npm install
cp .env.example .env
```

Isi `VITE_OPENWEATHER_API_KEY` di `.env` dengan API key gratis dari [openweathermap.org/api](https://openweathermap.org/api). **Jika dikosongkan, aplikasi tetap berjalan normal** dan otomatis memakai data cuaca simulasi (ditandai "data simulasi" di UI) — tidak ada langkah wajib sebelum `npm run dev`.

## Menjalankan

```bash
npm run dev       # dev server di http://localhost:5173
npm run build     # build produksi ke /dist
npm run preview   # preview hasil build
```

## Sumber Data

| Data | Sumber | Endpoint | Interval refresh |
|---|---|---|---|
| Gempa bumi | USGS Earthquake API | `all_day.geojson` | 60 detik |
| Suhu ekstrem | OpenWeatherMap Current Weather | 8 kota watchlist lintas iklim | 5 menit |

Catatan desain: kedua sumber di-polling secara **independen** (interval terpisah, error terpisah) — jika salah satu API lambat atau gagal, sumber lainnya tetap tampil normal.

## Penanganan Error

- Gagal fetch gempa → daftar gempa lama tetap ditampilkan, badge error muncul di sidebar.
- Gagal fetch cuaca / API key kosong → otomatis fallback ke data simulasi realistis per kota, ditandai jelas di popup dan sidebar.
- Error render peta (Leaflet) → ditangkap oleh error boundary, sidebar tetap berfungsi, tombol "Coba lagi" muncul di area peta.

## Kustomisasi Severity

Threshold magnitudo gempa dan suhu ekstrem ada satu tempat: `src/utils/severity.js`. Ubah di sana dan otomatis konsisten di peta, sidebar, dan kartu statistik.
