import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';
import { cities, cityById } from '../data/cities';
import { getRoute, getWeather } from '../utils/api';
import { assessTrip, ROAD_FACTOR } from '../utils/readiness';
import Badge from '../components/Badge';

function FitBounds({ path }) {
  const map = useMap();
  useEffect(() => {
    if (path?.length) map.fitBounds(path, { padding: [30, 30] });
  }, [path, map]);
  return null;
}

export default function TripCheck() {
  const { t, lang } = useLang();
  const { trucks, startTrip } = useStore();
  const nav = useNavigate();
  const [form, setForm] = useState({ truckId: '', origin: 'jeddah', destination: 'riyadh', roadType: 'highway', driver: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setResult(null); };

  const check = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.truckId || !form.driver.trim()) return setError(t('required'));
    if (form.origin === form.destination) return setError(t('sameCity'));
    setLoading(true);
    const from = cityById(form.origin);
    const to = cityById(form.destination);
    const [route, weather] = await Promise.all([getRoute(from, to), getWeather(to)]);
    const truck = trucks.find((x) => x.id === form.truckId);
    const assessment = assessTrip({ truck, distanceKm: route.distanceKm, roadType: form.roadType, weather });
    setResult({ route, weather, ...assessment });
    setLoading(false);
  };

  const approve = () => {
    startTrip({
      truckId: form.truckId,
      driver: form.driver.trim(),
      origin: form.origin,
      destination: form.destination,
      roadType: form.roadType,
      distanceKm: result.route.distanceKm,
      durationH: result.route.durationH,
      decision: result.decision,
      risk: result.risk,
    });
    nav('/trips');
  };

  return (
    <>
      <h1>{t('tripCheck')}</h1>
      <form className="card form-grid" onSubmit={check}>
        <label>{t('truck')}
          <select value={form.truckId} onChange={set('truckId')}>
            <option value="">{t('selectTruck')}</option>
            {trucks.map((x) => <option key={x.id} value={x.id}>{x.plate} · {x.model}</option>)}
          </select>
        </label>
        <label>{t('driver')}<input value={form.driver} onChange={set('driver')} /></label>
        <label>{t('origin')}
          <select value={form.origin} onChange={set('origin')}>
            {cities.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
          </select>
        </label>
        <label>{t('destination')}
          <select value={form.destination} onChange={set('destination')}>
            {cities.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
          </select>
        </label>
        <label>{t('roadType')}
          <select value={form.roadType} onChange={set('roadType')}>
            {Object.keys(ROAD_FACTOR).map((r) => <option key={r} value={r}>{t(`road_${r}`)}</option>)}
          </select>
        </label>
        <div className="full">
          {error && <div className="error" role="alert">{error}</div>}
          <button className="btn primary" disabled={loading} aria-busy={loading}>{loading && <span className="spinner" aria-hidden="true" />}
            {loading ? t('checking') : t('checkReadiness')}</button>
        </div>
      </form>

      {loading && !result && <div className="card loading-card"><span className="spinner dark" aria-hidden="true" /> {t('checking')}</div>}

      {result && (
        <div className="grid2">
          <section className={`card decision ${result.decision}`} aria-live="polite">
            <div className="row between">
              <h2>{t('decision')}</h2>
              <Badge value={result.decision} />
            </div>
            <div className="risk">
              <div className="muted small">{t('riskScore')}</div>
              <div className="meter big"><div className={`fill ${result.decision}`} style={{ width: `${result.risk}%` }} /></div>
              <strong dir="ltr">{result.risk} / 100</strong>
            </div>
            <div className="facts">
              <div><span className="muted">{t('distance')}</span><strong>{result.route.distanceKm} {t('km')}</strong></div>
              <div><span className="muted">{t('duration')}</span><strong>{result.route.durationH} {t('hours')}</strong></div>
              {result.weather ? (
                <>
                  <div><span className="muted">{t('temp')}</span><strong>{result.weather.temp}°C</strong></div>
                  <div><span className="muted">{t('wind')}</span><strong>{result.weather.wind} km/h</strong></div>
                </>
              ) : <div className="muted small">{t('weatherUnavailable')}</div>}
            </div>
            {result.route.fallback && <div className="note">{t('apiFallback')}</div>}

            <h3>{t('reasons')}</h3>
            <ul>{result.reasons.map((r, i) => <li key={i}>{r[lang]}</li>)}</ul>
            <h3>{t('recommendations')}</h3>
            <ul>{result.recs.map((r, i) => <li key={i}>{r[lang]}</li>)}</ul>

            {result.decision !== 'NOT_READY' && (
              <button className="btn primary" onClick={approve}>{t('startTrip')}</button>
            )}
          </section>

          <section className="card map-card">
            <MapContainer aria-label={t('distance')} center={[23.8, 44]} zoom={5} scrollWheelZoom={false} className="map">
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Polyline positions={result.route.path} pathOptions={{ color: '#0f766e', weight: 4 }} />
              <CircleMarker center={result.route.path[0]} radius={7} pathOptions={{ color: '#0f766e', fillOpacity: 1 }} />
              <CircleMarker center={result.route.path.at(-1)} radius={7} pathOptions={{ color: '#b91c1c', fillOpacity: 1 }} />
              <FitBounds path={result.route.path} />
            </MapContainer>
          </section>
        </div>
      )}
    </>
  );
}
