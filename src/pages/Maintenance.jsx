import { useState } from 'react';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';
import { kmSinceService, truckStatus } from '../utils/readiness';
import Badge from '../components/Badge';
import { formatDate } from '../utils/format';

export default function Maintenance() {
  const { t, lang } = useLang();
  const { trucks, maintenance, recordMaintenance } = useStore();
  const [truckId, setTruckId] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const plate = (id) => trucks.find((x) => x.id === id)?.plate ?? '-';
  const fmt = (d) => formatDate(d, lang);

  // Trucks most in need of service first
  const queue = [...trucks].sort((a, b) => kmSinceService(b) / b.serviceInterval - kmSinceService(a) / a.serviceInterval);

  const submit = (e) => {
    e.preventDefault();
    if (!truckId || !notes.trim()) { setError(t('required')); setMsg(''); return; }
    recordMaintenance(truckId, notes.trim());
    setTruckId(''); setNotes(''); setError('');
    setMsg(t('maintenanceDone'));
  };

  return (
    <>
      <h1>{t('maintenance')}</h1>
      <div className="grid2">
        <section className="card">
          <h2>{t('recordMaintenance')}</h2>
          <form className="stack" onSubmit={submit}>
            <label>{t('truck')}
              <select value={truckId} onChange={(e) => setTruckId(e.target.value)}>
                <option value="">{t('selectTruck')}</option>
                {trucks.map((x) => <option key={x.id} value={x.id}>{x.plate} · {x.model}</option>)}
              </select>
            </label>
            <label>{t('maintenanceNotes')}
              <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            {error && <div className="error" role="alert">{error}</div>}
            {msg && <div className="success" role="status">{msg}</div>}
            <button className="btn primary">{t('save')}</button>
          </form>
        </section>

        <section className="card">
          <h2>{t('trucks')}</h2>
          <ul className="plain">
            {queue.map((x) => (
              <li key={x.id} className="row between">
                <span><strong>{x.plate}</strong> <span className="muted small">{kmSinceService(x).toLocaleString()} / {x.serviceInterval.toLocaleString()} {t('km')}</span></span>
                <Badge value={truckStatus(x)} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card table-wrap">
        <h2>{t('maintenanceLog')}</h2>
        <table>
          <thead><tr><th>{t('date')}</th><th>{t('truck')}</th><th>{t('notes')}</th><th>{t('odometer')}</th><th>{t('by')}</th></tr></thead>
          <tbody>
            {maintenance.map((m) => (
              <tr key={m.id}>
                <td>{fmt(m.date)}</td><td>{plate(m.truckId)}</td><td>{m.notes}</td>
                <td className="num">{m.odometer.toLocaleString()}</td><td>{m.by}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
