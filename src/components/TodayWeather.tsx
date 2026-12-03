import { useState } from 'react';
import { useI18n } from '../i18n';
import { OCCASIONS, type Occasion, type OutfitPlan } from '../lib/outfitPlan';
import type { WeatherController } from '../lib/useWeather';
import { DEFAULT_CITIES, searchCity, type CityOption, type WeatherCondition, type WeatherNow } from '../lib/weather';
import type { Element } from '../lib/wuxing';
import { Sheet } from './ui';

const CONDITIONS: WeatherCondition[] = [
  'clear',
  'cloudy',
  'overcast',
  'fog',
  'drizzle',
  'rain',
  'snow',
  'storm',
];

const CONDITION_ICON: Record<WeatherCondition, string> = {
  clear: '☀️',
  cloudy: '⛅',
  overcast: '☁️',
  fog: '🌫',
  drizzle: '🌦',
  rain: '🌧',
  snow: '🌨',
  storm: '⛈',
};

interface TodayWeatherProps {
  controller: WeatherController;
  occasion: Occasion;
  onOccasion: (occasion: Occasion) => void;
  plan: OutfitPlan;
  element: Element;
}

export function TodayWeather({
  controller,
  occasion,
  onOccasion,
  plan,
  element,
}: TodayWeatherProps) {
  const { t, format } = useI18n();
  const { weather } = controller;
  const [cityOpen, setCityOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);

  return (
    <section className="card weather-card">
      <div className="card-head">
        <h2>{t.weather.title}</h2>
        <span className="muted small">{t.weather.hint}</span>
      </div>

      {weather ? (
        <WeatherSummary weather={weather} busy={controller.busy} onRefresh={() => void controller.refresh()} />
      ) : (
        <div className="weather-start">
          <button
            type="button"
            className="primary-btn compact"
            onClick={() => void controller.locate()}
            disabled={controller.busy}
          >
            {controller.busy ? t.weather.locating : t.weather.locate}
          </button>
          <button type="button" className="ghost-btn compact" onClick={() => setCityOpen(true)}>
            {t.weather.city}
          </button>
        </div>
      )}

      {controller.error === 'denied' ? <p className="form-error">{t.weather.denied}</p> : null}
      {controller.error === 'failed' ? <p className="form-error">{t.weather.failed}</p> : null}

      <div className="weather-plan">
        <span className="palette-label">{t.weather.planTitle}</span>
        <p className="weather-plan-line">
          {format(t.weather.planLine, {
            element: t.elements[element].name,
            thickness: t.weather.thickness[plan.thickness],
            layers: t.weather.layerCount[plan.layers],
            material: t.elements[plan.fabricElement].material,
          })}
        </p>
        <p className="muted small">
          {plan.umbrella ? t.weather.umbrella : t.weather.noUmbrella}
        </p>
      </div>

      <div className="field">
        <span>{t.weather.occasionTitle}</span>
        <div className="chip-select">
          {OCCASIONS.map((item) => (
            <button
              type="button"
              key={item}
              className={`select-chip${occasion === item ? ' is-active' : ''}`}
              onClick={() => onOccasion(item)}
              aria-pressed={occasion === item}
            >
              {t.weather.occasions[item]}
            </button>
          ))}
        </div>
        <p className="muted small">{t.weather.occasionTips[occasion]}</p>
      </div>

      <div className="weather-links">
        <button type="button" className="link-btn" onClick={() => setCityOpen(true)}>
          {t.weather.change}
        </button>
        <button type="button" className="link-btn" onClick={() => setManualOpen(true)}>
          {t.weather.manual}
        </button>
      </div>

      <CitySheet
        open={cityOpen}
        onClose={() => setCityOpen(false)}
        onPick={async (city) => {
          setCityOpen(false);
          await controller.chooseCity(city);
        }}
      />
      <ManualSheet
        open={manualOpen}
        initial={weather}
        onClose={() => setManualOpen(false)}
        onApply={(manual) => {
          setManualOpen(false);
          controller.applyManual(manual);
        }}
      />
    </section>
  );
}

function WeatherSummary({
  weather,
  busy,
  onRefresh,
}: {
  weather: WeatherNow;
  busy: boolean;
  onRefresh: () => void;
}) {
  const { t, tag, format } = useI18n();
  const time = new Date(weather.updatedAt).toLocaleTimeString(tag, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <>
      <div className="weather-now">
        <span className="weather-icon" aria-hidden="true">
          {CONDITION_ICON[weather.condition]}
        </span>
        <div className="weather-main">
          <span className="weather-temp">{weather.tempC}°</span>
          <span className="weather-cond">
            {t.weather.conditions[weather.condition]}
            {weather.place ? ` · ${weather.place}` : ''}
          </span>
        </div>
        <button type="button" className="link-btn" onClick={onRefresh} disabled={busy}>
          {busy ? t.weather.locating : t.weather.refresh}
        </button>
      </div>
      <div className="weather-meta">
        <span>
          {t.weather.feelsLike} {weather.feelsC}°
        </span>
        <span>
          {t.weather.rain} {weather.rainChance}%
        </span>
        <span>
          {t.weather.wind} {weather.windKph} km/h
        </span>
      </div>
      <p className="muted small">
        {format(t.weather.updated, { time })} · {t.weather.source}
      </p>
    </>
  );
}

function CitySheet({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (city: CityOption) => void | Promise<void>;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityOption[] | null>(null);
  const [busy, setBusy] = useState(false);

  const runSearch = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      setResults(await searchCity(query));
    } catch {
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  const cities = results ?? DEFAULT_CITIES;

  return (
    <Sheet open={open} title={t.weather.city} closeLabel={t.common.close} onClose={onClose}>
      <div className="city-search">
        <input
          type="search"
          value={query}
          placeholder={t.weather.searchPlaceholder}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void runSearch();
          }}
        />
        <button type="button" className="ghost-btn compact" onClick={() => void runSearch()} disabled={busy}>
          {busy ? t.weather.searching : t.weather.search}
        </button>
      </div>
      {results && results.length === 0 ? <p className="muted small">{t.weather.noResult}</p> : null}
      <ul className="city-list">
        {cities.map((city) => (
          <li key={`${city.lat},${city.lon}`}>
            <button type="button" className="city-row" onClick={() => void onPick(city)}>
              <span>{city.name}</span>
              {city.region ? <em>{city.region}</em> : null}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function ManualSheet({
  open,
  initial,
  onClose,
  onApply,
}: {
  open: boolean;
  initial: WeatherNow | null;
  onClose: () => void;
  onApply: (manual: { tempC: number; condition: WeatherCondition }) => void;
}) {
  const { t } = useI18n();
  const [temp, setTemp] = useState(initial?.tempC ?? 24);
  const [condition, setCondition] = useState<WeatherCondition>(initial?.condition ?? 'clear');

  return (
    <Sheet
      open={open}
      title={t.weather.manual}
      closeLabel={t.common.close}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ghost-btn" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={() => onApply({ tempC: temp, condition })}
          >
            {t.weather.apply}
          </button>
        </>
      }
    >
      <p className="muted small">{t.weather.manualHint}</p>
      <label className="field">
        <span>
          {t.weather.temp} · {temp}°
        </span>
        <input
          type="range"
          min={-10}
          max={40}
          value={temp}
          onChange={(event) => setTemp(Number(event.target.value))}
        />
      </label>
      <div className="field">
        <span>{t.weather.condition}</span>
        <div className="chip-select">
          {CONDITIONS.map((item) => (
            <button
              type="button"
              key={item}
              className={`select-chip${condition === item ? ' is-active' : ''}`}
              onClick={() => setCondition(item)}
              aria-pressed={condition === item}
            >
              {CONDITION_ICON[item]} {t.weather.conditions[item]}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
