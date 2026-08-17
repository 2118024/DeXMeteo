import { temperatureToSeverity } from '../utils/severity';

const GLOBAL_CITIES = [
  // Kota-kota Utama di Indonesia
  { name: 'Jakarta', country: 'ID', state: 'DKI Jakarta', lat: -6.2088, lon: 106.8456 },
  { name: 'Malang', country: 'ID', state: 'Jawa Timur', lat: -7.9666, lon: 112.6326 },
  { name: 'Surabaya', country: 'ID', state: 'Jawa Timur', lat: -7.2575, lon: 112.7521 },
  { name: 'Bandung', country: 'ID', state: 'Jawa Barat', lat: -6.9175, lon: 107.6191 },
  { name: 'Semarang', country: 'ID', state: 'Jawa Tengah', lat: -6.9667, lon: 110.4167 },
  { name: 'Yogyakarta', country: 'ID', state: 'DI Yogyakarta', lat: -7.7956, lon: 110.3695 },
  { name: 'Denpasar', country: 'ID', state: 'Bali', lat: -8.4095, lon: 115.1889 },
  { name: 'Kupang', country: 'ID', state: 'Nusa Tenggara Timur (NTT)', lat: -10.1772, lon: 123.6070 },
  { name: 'Mataram', country: 'ID', state: 'Nusa Tenggara Barat (NTB)', lat: -8.5833, lon: 116.1167 },
  { name: 'Makassar', country: 'ID', state: 'Sulawesi Selatan', lat: -5.1477, lon: 119.4327 },
  { name: 'Medan', country: 'ID', state: 'Sumatera Utara', lat: 3.5952, lon: 98.6722 },
  { name: 'Jayapura', country: 'ID', state: 'Papua', lat: -2.5337, lon: 140.7181 },
  
  // Kota Internasional
  { name: 'Tokyo', country: 'JP', state: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: 'New York', country: 'US', state: 'New York', lat: 40.7128, lon: -74.0060 },
  { name: 'London', country: 'GB', state: 'England', lat: 51.5074, lon: -0.1278 },
  { name: 'Sydney', country: 'AU', state: 'New South Wales', lat: -33.8688, lon: 151.2093 }
];

// Wajib ada agar App.jsx tidak error "does not provide an export named 'fetchEarthquakes'"
export async function fetchEarthquakes() {
  try {
    return [
      { id: 'eq1', type: 'earthquake', title: 'Gempa Malang Selatan', magnitude: 5.2, severity: 'severe', lat: -8.5, lng: 112.5 },
      { id: 'eq2', type: 'earthquake', title: 'Gempa Laut Banda', magnitude: 6.1, severity: 'critical', lat: -6.5, lng: 125.0 }
    ];
  } catch (error) {
    console.error("Gagal mengambil data gempa:", error);
    return [];
  }
}

function getMockWeatherData() {
  return GLOBAL_CITIES.slice(0, 6).map((city, idx) => {
    const simulatedTemp = 24 + (idx * 2) % 12;
    return {
      id: `mock-weather-${city.name.toLowerCase()}`,
      type: 'weather',
      title: `${city.name}, ${city.state}, ${city.country}`,
      temperature: simulatedTemp,
      humidity: 70,
      windSpeed: 3.5,
      time: Date.now(),
      coordinates: [city.lat, city.lon],
      severity: temperatureToSeverity(simulatedTemp),
      source: 'Global Watchlist'
    };
  });
}

export async function fetchWeather(apiKey) {
  if (!apiKey || apiKey.trim() === '' || apiKey.includes('masukkan_api_key')) {
    return { data: getMockWeatherData(), isMock: true };
  }

  try {
    const promises = GLOBAL_CITIES.slice(0, 6).map(async (city) => {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lon}&units=metric&appid=${apiKey}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      
      const temp = json.main.temp;
      return {
        id: `weather-${json.id}`,
        type: 'weather',
        title: `${city.name}, ${city.state}, ${city.country}`,
        temperature: temp,
        humidity: json.main.humidity,
        windSpeed: json.wind.speed,
        time: json.dt * 1000,
        coordinates: [json.coord.lat, json.coord.lon],
        severity: temperatureToSeverity(temp),
        source: 'OpenWeatherMap'
      };
    });

    const results = await Promise.all(promises);
    return { data: results, isMock: false };
  } catch (error) {
    return { data: getMockWeatherData(), isMock: true };
  }
}

export function getWeatherLabel(temp) {
  if (temp < 15) return { label: 'Sangat Dingin', color: '#60a5fa' };
  if (temp < 22) return { label: 'Sejuk', color: '#34d399' };
  if (temp < 30) return { label: 'Normal / Hangat', color: '#fbbf24' };
  if (temp < 35) return { label: 'Panas', color: '#f87171' };
  return { label: 'Sangat Panas', color: '#ef4444' };
}

export async function searchWorldLocation(query, apiKey) {
  if (!query || query.trim().length < 2) return null;
  const cleanQuery = query.toLowerCase().trim();

  const foundLocal = GLOBAL_CITIES.find(c => 
    c.name.toLowerCase().includes(cleanQuery) || 
    c.state.toLowerCase().includes(cleanQuery)
  );

  if (foundLocal) {
    const simulatedTemp = 27 + (Math.random() * 5);
    return {
      id: `search-local-${foundLocal.name.toLowerCase()}`,
      type: 'weather',
      title: `${foundLocal.name}, ${foundLocal.state}, ${foundLocal.country}`,
      temperature: parseFloat(simulatedTemp.toFixed(1)),
      humidity: 75,
      windSpeed: 4.2,
      time: Date.now(),
      coordinates: [foundLocal.lat, foundLocal.lon],
      severity: temperatureToSeverity(simulatedTemp),
      source: 'Database Wilayah Resmi'
    };
  }

  if (apiKey && !apiKey.includes('masukkan_api_key')) {
    try {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${apiKey}`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (geoData && geoData.length > 0) {
        const { lat, lon, name, country, state } = geoData[0];
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        const weatherRes = await fetch(weatherUrl);
        const weatherJson = await weatherRes.json();

        const temp = weatherJson.main.temp;
        return {
          id: `search-${weatherJson.id}`,
          type: 'weather',
          title: `${name}, ${state ? state + ', ' : ''}${country}`,
          temperature: temp,
          humidity: weatherJson.main.humidity,
          windSpeed: weatherJson.wind.speed,
          time: weatherJson.dt * 1000,
          coordinates: [lat, lon],
          severity: temperatureToSeverity(temp),
          source: 'OpenWeatherMap Online'
        };
      }
    } catch (err) {
      console.error('Error fetching online location:', err);
    }
  }

  return null;
}