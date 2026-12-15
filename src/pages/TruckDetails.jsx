import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';
import { kmSinceService, truckHealth, truckStatus } from '../utils/readiness';
import Badge from '../components/Badge';
import { formatDate } from '../utils/format';
import NotFound from './NotFound';

export default function TruckDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { t, lang } = useLang();
  const { trucks, maintenance, user, reportFault, resolveFault, deleteTruck } = useStore();
  const [desc, setDesc] = useState('');
  const [severity, setSeverity] = useState('medium');

  const truck = trucks.find((x) => x.id === id);
  if (!truck) return <NotFound />;

  const logs = maintenance.filter((m) => m.truckId === id);
  const fmt = (d) => formatDate(d, lang);

  const submitFault = (e) => {
    e.preventDefault();
    if (!desc.trim()) return;
    reportFault(id, desc.trim(), severity);
    setDesc('');
  };

  return (
    <>
      <Link to="/trucks" className="muted">{lang === 'ar' ? '→' : '←'} {t('back')}</Link>
      <div className="row between">
        <h1>{truck.plate} <Badge value={truckStatus(truck)} /></h1>
        {user.role === 'admin' && (
          <button className="btn danger" onClick={() => { deleteTruck(id); nav('/trucks'); }}>{t('delete')}</button>
        )}
      </div>

      <div className="kpis">
        <Info label={t('model')} value={`${truck.model} (${truck.year})`} />
        <Info label={t('odometer')} value={truck.odometer.toLocaleString()} />
        <Info label={t('sinceService')} value={`${kmSinceService(truck).toLocaleString()} / ${truck.serviceInterval.toLocaleString()}`} />
        <Info label={t('health')} value={truckHealth(truck)} />
      </div>

      <div className="grid2">
        <section className="card">
          <h2>{t('faults')}</h2>
          {truck.faults.length === 0 ? <p className="muted">{t('noData')}</p> : (
            <ul className="plain">
              {truck.faults.map((f) => (
                <li key={f.id} className={`row between ${f.open ? '' : 'resolved'}`}>
                  <span>
                    <span className={`sev ${f.severity}`}>{t(`sev_${f.severity}`)}</span> {f.desc}
                    <span className="muted small"> · {fmt(f.date)}</span>
                  </span>
                  {f.open && user.role !== 'manager' && (
                    <button className="btn small" onClick={() => resolveFault(id, f.id)}>{t('resolve')}</button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <form className="row wrap" onSubmit={submitFault} style={{ marginTop: 12 }}>
            <input placeholder={t('faultDesc')} value={desc} onChange={(e) => setDesc(e.target.value)} />
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              {['low', 'medium', 'critical'].map((s) => <option key={s} value={s}>{t(`sev_${s}`)}</option>)}
            </select>
            <button className="btn primary" type="submit">{t('reportFault')}</button>
          </form>
        </section>

        <section className="card">
          <h2>{t('maintenanceLog')}</h2>
          {logs.length === 0 ? <p className="muted">{t('noData')}</p> : (
            <ul className="plain">
              {logs.map((m) => (
                <li key={m.id}>
                  <strong>{fmt(m.date)}</strong> · {m.notes}
                  <div className="muted small">{t('by')}: {m.by} · {t('odometer')}: {m.odometer.toLocaleString()}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Info({ label, value }) {
  return (
    <div className="card kpi">
      <div className="muted small">{label}</div>
      <div className="kpi-value sm">{value}</div>
    </div>
  );
}
