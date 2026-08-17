import { useState, useEffect, useCallback } from 'react';
import { fetchEarthquakes } from '../services/earthquakeService';
import { fetchWeather } from '../services/weatherService';

export function useDisasterData() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [loadingEq, setLoadingEq] = useState(true);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [errorEq, setErrorEq] = useState(null);
  const [isWeatherMock, setIsWeatherMock] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || '';

  const loadEarthquakes = useCallback(async () => {
    try {
      const data = await fetchEarthquakes();
      setEarthquakes(data);
      setErrorEq(null);
    } catch (err) {
      setErrorEq(err.message);
    } finally {
      setLoadingEq(false);
    }
  }, []);

  const loadWeather = useCallback(async () => {
    try {
      const { data, isMock } = await fetchWeather(apiKey);
      setWeatherData(data);
      setIsWeatherMock(isMock);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWeather(false);
    }
  }, [apiKey]);

  useEffect(() => {
    loadEarthquakes();
    loadWeather();

    const eqInterval = setInterval(loadEarthquakes, 60000);
    const weatherInterval = setInterval(loadWeather, 300000);
    const timeInterval = setInterval(() => setLastUpdated(new Date()), 1000);

    return () => {
      clearInterval(eqInterval);
      clearInterval(weatherInterval);
      clearInterval(timeInterval);
    };
  }, [loadEarthquakes, loadWeather]);

  return {
    earthquakes,
    weatherData,
    loading: loadingEq && loadingWeather,
    errorEq,
    isWeatherMock,
    lastUpdated,
    refresh: () => {
      loadEarthquakes();
      loadWeather();
    }
  };
}