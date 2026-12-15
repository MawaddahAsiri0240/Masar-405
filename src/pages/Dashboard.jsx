import { Link } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { isDelayed, useAlerts, useStore } from '../context/store';
import { truckHealth, truckStatus } from '../utils/readiness';
import { routeLabel } from '../data/cities';
import Badge from '../components/Badge';

export default function Dashboard() {
  const { t, lang } = useLang();
  const { trucks, trips } = useStore();
  const alerts = useAlerts();

  const counts = { READY: 0, CHECK: 0, NOT_READY: 0 };
  trucks.forEach((tr) => counts[truckStatus(tr)]++);
  const openFaults = trucks.reduce((n, tr) => n + tr.faults.filter((f) => f.open).length, 0);
  const active = trips.filter((x) => x.status === 'active').length;
  const total = trucks.length || 1;

  return (
    <>
      <h1>{t('dashboard')}</h1>
      <div className="kpis">
        <Kpi label={t('totalTrucks')} value={trucks.length} />
        <Kpi label={t('activeTrips')} value={active} />
        <Kpi label={t('openFaults')} value={openFaults} tone={openFaults ? 'warn' : ''} />
        <Kpi label={t('activeAlerts')} value={alerts.length} tone={alerts.length ? 'bad' : ''} />
      </div>

      <div className="grid2">
        <section className="card">
          <h2>{t('fleetHealth')}</h2>
          <div className="stack-bar">
            {['READY', 'CHECK', 'NOT_READY'].map((k) =>
              counts[k] ? <div key={k} className={`seg ${k}`} style={{ flex: counts[k] / total }} /> : null,
            )}
          </div>
          <div className="legend">
            {['READY', 'CHECK', 'NOT_READY'].map((k) => (
              <span key={k}><Badge value={k} /> {counts[k]}</span>
            ))}
          </div>
          <ul className="health-list">
            {trucks.map((tr) => {
              const h = truckHealth(tr);
              return (
                <li key={tr.id}>
                  <Link to={`/trucks/${tr.id}`}>{tr.plate}</Link>
                  <div className="meter"><div className={`fill ${truckStatus(tr)}`} style={{ width: `${h}%` }} /></div>
                  <span className="num">{h}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card">
          <h2>{t('alerts')}</h2>
          {alerts.length === 0 ? <p className="muted">{t('noAlerts')}</p> : (
            <ul className="alert-list">
              {alerts.slice(0, 5).map((a) => <li key={a.id} className={a.level}>{t(a.key, a.vars)}</li>)}
            </ul>
          )}
          <h2 style={{ marginTop: 20 }}>{t('recentTrips')}</h2>
          {trips.length === 0 ? <p className="muted">{t('noData')}</p> : (
            <ul className="plain">
              {trips.slice(0, 4).map((x) => (
                <li key={x.id} className="row between">
                  <span>{x.id} · {routeLabel(x.origin, x.destination, lang)}</span>
                  <Badge value={isDelayed(x) ? 'delayed' : x.status} label={t(isDelayed(x) ? 'delayed' : x.status === 'active' ? 'inProgress' : 'completed')} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Kpi({ label, value, tone = '' }) {
  return (
    <div className={`card kpi ${tone}`}>
      <div className="muted small">{label}</div>
      <div className="kpi-value">{value}</div>
    </div>
  );
}
