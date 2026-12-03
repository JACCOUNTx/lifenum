import { loadJSON, saveJSON } from './storage';

export type WeatherCondition =
  | 'clear'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherNow {
  place: string;
  tempC: number;
  feelsC: number;
  rainChance: number;
  windKph: number;
  condition: WeatherCondition;
  isDay: boolean;
  updatedAt: number;
  /** True when the numbers come from the manual weather mode rather than a live forecast. */
  manual: boolean;
}

export interface CityOption {
  name: string;
  region: string;
  lat: number;
  lon: number;
}

export const DEFAULT_CITIES: CityOption[] = [
  { name: '香港', region: 'Hong Kong', lat: 22.3193, lon: 114.1694 },
  { name: '九龍', region: 'Kowloon', lat: 22.3167, lon: 114.1833 },
  { name: '台北', region: 'Taipei', lat: 25.033, lon: 121.5654 },
  { name: '台中', region: 'Taichung', lat: 24.1477, lon: 120.6736 },
  { name: '新加坡', region: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { name: '吉隆坡', region: 'Kuala Lumpur', lat: 3.139, lon: 101.6869 },
  { name: '東京', region: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { name: '首爾', region: 'Seoul', lat: 37.5665, lon: 126.978 },
  { name: '上海', region: 'Shanghai', lat: 31.2304, lon: 121.4737 },
  { name: '倫敦', region: 'London', lat: 51.5072, lon: -0.1276 },
  { name: '紐約', region: 'New York', lat: 40.7128, lon: -74.006 },
  { name: '悉尼', region: 'Sydney', lat: -33.8688, lon: 151.2093 },
];

const CACHE_KEY = 'weather';
const CACHE_TTL_MS = 20 * 60 * 1000;

interface WeatherCache {
  lat: number;
  lon: number;
  place: string;
  value: WeatherNow;
}

export function cachedWeather(lat: number, lon: number): WeatherNow | null {
  const cache = loadJSON<WeatherCache | null>(CACHE_KEY, null);
  if (!cache || cache.lat !== lat || cache.lon !== lon) return null;
  if (Date.now() - cache.value.updatedAt > CACHE_TTL_MS) return null;
  return cache.value;
}

function conditionFromCode(code: number): WeatherCondition {
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'cloudy';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

export async function fetchWeather(
  lat: number,
  lon: number,
  place: string,
): Promise<WeatherNow> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}` +
    '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day' +
    '&daily=precipitation_probability_max&forecast_days=1&timezone=auto';
  const response = await fetch(url);
  if (!response.ok) throw new Error(`weather ${response.status}`);
  const body = (await response.json()) as {
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      weather_code?: number;
      wind_speed_10m?: number;
      is_day?: number;
    };
    daily?: { precipitation_probability_max?: number[] };
  };
  const current = body.current;
  if (!current || typeof current.temperature_2m !== 'number') throw new Error('weather empty');
  const value: WeatherNow = {
    place,
    tempC: Math.round(current.temperature_2m),
    feelsC: Math.round(current.apparent_temperature ?? current.temperature_2m),
    rainChance: Math.round(body.daily?.precipitation_probability_max?.[0] ?? 0),
    windKph: Math.round(current.wind_speed_10m ?? 0),
    condition: conditionFromCode(current.weather_code ?? 3),
    isDay: (current.is_day ?? 1) === 1,
    updatedAt: Date.now(),
    manual: false,
  };
  saveJSON(CACHE_KEY, { lat, lon, place, value } satisfies WeatherCache);
  return value;
}

export function manualWeather(tempC: number, condition: WeatherCondition): WeatherNow {
  const rainChance =
    condition === 'rain' || condition === 'storm'
      ? 90
      : condition === 'drizzle'
        ? 60
        : condition === 'snow'
          ? 55
          : condition === 'overcast'
            ? 30
            : condition === 'fog'
              ? 15
              : 5;
  return {
    place: '',
    tempC,
    feelsC: tempC,
    rainChance,
    windKph: 0,
    condition,
    isDay: true,
    updatedAt: Date.now(),
    manual: true,
  };
}

export function geolocation(): Promise<{ lat: number; lon: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

interface GeocodeResponse {
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }[];
}

export async function searchCity(query: string): Promise<CityOption[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    `?name=${encodeURIComponent(trimmed)}&count=6&language=zh&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`geocode ${response.status}`);
  const body = (await response.json()) as GeocodeResponse;
  return (body.results ?? []).map((row) => ({
    name: row.name,
    region: [row.admin1, row.country].filter(Boolean).join(' · '),
    lat: row.latitude,
    lon: row.longitude,
  }));
}
