import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';
import { kmSinceService, truckHealth, truckStatus } from '../utils/readiness';
import Badge from '../components/Badge';
import FilterBar from '../components/FilterBar';
import { matches } from '../utils/format';

const empty = { plate: '', model: '', year: '', odometer: '', serviceInterval: '15000' };

export default function Trucks() {
  const { t } = useLang();
  const { trucks, addTruck, user } = useStore();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const canEdit = user.role !== 'technician';

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => String(v).trim() === '')) return setError(t('required'));
    const odo = Number(form.odometer);
    addTruck({
      plate: form.plate.trim().toUpperCase(),
      model: form.model.trim(),
      year: Number(form.year),
      odometer: odo,
      lastServiceOdometer: odo,
      serviceInterval: Number(form.serviceInterval),
    });
    setForm(null);
    setError('');
  };

  // Search and filter are applied on every render; the list is small
  const visible = trucks.filter(
    (tr) => matches(query, tr.plate, tr.model) && (status === 'all' || truckStatus(tr) === status),
  );

  return (
    <>
      <div className="row between">
        <h1>{t('trucks')}</h1>
        {canEdit && !form && <button className="btn primary" onClick={() => setForm(empty)}>+ {t('addTruck')}</button>}
      </div>

      {form && (
        <form className="card form-grid" onSubmit={submit}>
          <label>{t('plate')}<input value={form.plate} onChange={set('plate')} /></label>
          <label>{t('model')}<input value={form.model} onChange={set('model')} /></label>
          <label>{t('year')}<input type="number" min="1990" max="2030" value={form.year} onChange={set('year')} /></label>
          <label>{t('odometer')}<input type="number" min="0" value={form.odometer} onChange={set('odometer')} /></label>
          <label>{t('serviceInterval')}<input type="number" min="1000" step="500" value={form.serviceInterval} onChange={set('serviceInterval')} /></label>
          {error && <div className="error full" role="alert">{error}</div>}
          <div className="row full">
            <button className="btn primary" type="submit">{t('save')}</button>
            <button className="btn ghost" type="button" onClick={() => { setForm(null); setError(''); }}>{t('cancel')}</button>
          </div>
        </form>
      )}

      <FilterBar
        query={query}
        onQuery={setQuery}
        placeholder={t('searchTrucks')}
        status={status}
        onStatus={setStatus}
        options={['READY', 'CHECK', 'NOT_READY'].map((v) => ({ value: v, label: t(v) }))}
        count={visible.length}
        total={trucks.length}
      />

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t('plate')}</th><th>{t('model')}</th><th>{t('year')}</th>
              <th>{t('odometer')}</th><th>{t('sinceService')}</th><th>{t('health')}</th>
              <th>{t('status')}</th><th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((tr) => (
              <tr key={tr.id}>
                <td><strong>{tr.plate}</strong></td>
                <td>{tr.model}</td>
                <td>{tr.year}</td>
                <td className="num">{tr.odometer.toLocaleString()}</td>
                <td className="num">{kmSinceService(tr).toLocaleString()} / {tr.serviceInterval.toLocaleString()}</td>
                <td className="num">{truckHealth(tr)}</td>
                <td><Badge value={truckStatus(tr)} /></td>
                <td><Link className="btn small" to={`/trucks/${tr.id}`}>{t('view')}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="muted">{t(trucks.length ? 'noResults' : 'noData')}</p>}
      </div>
    </>
  );
}
