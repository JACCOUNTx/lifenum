import { useCallback, useEffect, useRef, useState } from 'react';
import { loadJSON, saveJSON } from './storage';
import {
  cachedWeather,
  fetchWeather,
  geolocation,
  manualWeather,
  type CityOption,
  type WeatherCondition,
  type WeatherNow,
} from './weather';

export type WeatherError = 'denied' | 'failed';

export interface WeatherManual {
  tempC: number;
  condition: WeatherCondition;
}

interface StoredCity {
  name: string;
  region: string;
  lat: number;
  lon: number;
}

const CITY_KEY = 'weather-city';
const MANUAL_KEY = 'weather-manual';

export interface WeatherController {
  weather: WeatherNow | null;
  busy: boolean;
  error: WeatherError | null;
  locate: () => Promise<void>;
  chooseCity: (city: CityOption) => Promise<void>;
  applyManual: (manual: WeatherManual) => void;
  refresh: () => Promise<void>;
}

/**
 * Live weather with three fallbacks: stored city, current position, manual entry.
 * Nothing is requested until the user acts, so declining location leaves the feature usable.
 */
export function useWeather(): WeatherController {
  const storedCity = useRef<StoredCity | null>(loadJSON<StoredCity | null>(CITY_KEY, null));
  const [weather, setWeather] = useState<WeatherNow | null>(() => {
    const manual = loadJSON<WeatherManual | null>(MANUAL_KEY, null);
    if (manual) return manualWeather(manual.tempC, manual.condition);
    const city = storedCity.current;
    return city ? cachedWeather(city.lat, city.lon) : null;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<WeatherError | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (lat: number, lon: number, name: string) => {
    const id = ++requestId.current;
    setBusy(true);
    setError(null);
    try {
      const value = await fetchWeather(lat, lon, name);
      if (id === requestId.current) setWeather(value);
    } catch {
      if (id === requestId.current) {
        setError('failed');
        const cached = cachedWeather(lat, lon);
        if (cached) setWeather(cached);
      }
    } finally {
      if (id === requestId.current) setBusy(false);
    }
  }, []);

  useEffect(() => {
    const city = storedCity.current;
    if (!city || weather) return;
    void load(city.lat, city.lon, city.name);
  }, [load, weather]);

  const locate = useCallback(async () => {
    const position = await geolocation();
    if (!position) {
      setError('denied');
      return;
    }
    await load(position.lat, position.lon, '');
  }, [load]);

  const chooseCity = useCallback(
    async (city: CityOption) => {
      const stored: StoredCity = {
        name: city.name,
        region: city.region,
        lat: city.lat,
        lon: city.lon,
      };
      storedCity.current = stored;
      saveJSON(CITY_KEY, stored);
      await load(city.lat, city.lon, city.name);
    },
    [load],
  );

  const applyManual = useCallback((manual: WeatherManual) => {
    saveJSON(MANUAL_KEY, manual);
    requestId.current += 1;
    setBusy(false);
    setError(null);
    setWeather(manualWeather(manual.tempC, manual.condition));
  }, []);

  const refresh = useCallback(async () => {
    const city = storedCity.current;
    if (!city) {
      await locate();
      return;
    }
    await load(city.lat, city.lon, city.name);
  }, [load, locate]);

  return { weather, busy, error, locate, chooseCity, applyManual, refresh };
}
