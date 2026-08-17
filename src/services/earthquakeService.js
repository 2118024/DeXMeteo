import { magnitudeToSeverity } from '../utils/severity';

export async function fetchEarthquakes() {
  try {
    const response = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
    if (!response.ok) throw new Error('Gagal mengambil data dari USGS');
    
    const data = await response.json();
    
    return data.features.map(item => {
      const [longitude, latitude, depth] = item.geometry.coordinates;
      const mag = item.properties.mag;
      return {
        id: item.id,
        type: 'earthquake',
        title: item.properties.place || 'Gempa Bumi Global',
        magnitude: mag,
        depth: depth,
        time: item.properties.time,
        coordinates: [latitude, longitude],
        url: item.properties.url,
        severity: magnitudeToSeverity(mag),
        source: 'USGS Real-time'
      };
    });
  } catch (error) {
    console.error('Error fetching earthquakes:', error);
    throw error;
  }
}