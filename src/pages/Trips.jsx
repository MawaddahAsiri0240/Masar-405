import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { isDelayed, useStore } from '../context/store';
import { routeLabel } from '../data/cities';
import Badge from '../components/Badge';
import FilterBar from '../components/FilterBar';
import { formatDateTime, matches } from '../utils/format';

export default function Trips() {
  const { t, lang } = useLang();
  const { trips, trucks, completeTrip } = useStore();
  const plate = (id) => trucks.find((x) => x.id === id)?.plate ?? '-';
  const fmt = (d) => formatDateTime(d, lang);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const eta = (x) => new Date(new Date(x.startedAt).getTime() + x.durationH * 3600_000);

  const statusOf = (x) => (isDelayed(x) ? 'delayed' : x.status);
  const visible = trips.filter(
    (x) => matches(query, x.id, x.driver, plate(x.truckId)) && (status === 'all' || statusOf(x) === status),
  );

  return (
    <>
      <div className="row between">
        <h1>{t('trips')}</h1>
        <Link className="btn primary" to="/trip-check">+ {t('tripCheck')}</Link>
      </div>
      <FilterBar
        query={query}
        onQuery={setQuery}
        placeholder={t('searchTrips')}
        status={status}
        onStatus={setStatus}
        options={[
          { value: 'active', label: t('inProgress') },
          { value: 'delayed', label: t('delayed') },
          { value: 'completed', label: t('completed') },
        ]}
        count={visible.length}
        total={trips.length}
      />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>{t('truck')}</th><th>{t('driver')}</th><th>{t('origin')} / {t('destination')}</th>
              <th>{t('distance')}</th><th>{t('decision')}</th><th>{t('started')}</th><th>{t('eta')}</th>
              <th>{t('status')}</th><th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((x) => {
              const late = isDelayed(x);
              return (
                <tr key={x.id}>
                  <td>{x.id}</td>
                  <td>{plate(x.truckId)}</td>
                  <td>{x.driver}</td>
                  <td>{routeLabel(x.origin, x.destination, lang)}</td>
                  <td className="num">{x.distanceKm} {t('km')}</td>
                  <td><Badge value={x.decision} /></td>
                  <td className="small">{fmt(x.startedAt)}</td>
                  <td className="small">{fmt(eta(x))}</td>
                  <td>
                    <Badge
                      value={late ? 'delayed' : x.status}
                      label={t(late ? 'delayed' : x.status === 'active' ? 'inProgress' : 'completed')}
                    />
                  </td>
                  <td>
                    {x.status === 'active' && (
                      <button className="btn small" onClick={() => completeTrip(x.id)}>{t('complete')}</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && <p className="muted">{t(trips.length ? 'noResults' : 'noData')}</p>}
      </div>
    </>
  );
}
