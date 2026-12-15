import { Link } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { useAlerts } from '../context/store';

export default function Alerts() {
  const { t } = useLang();
  const alerts = useAlerts();
  return (
    <>
      <h1>{t('alerts')}</h1>
      <section className="card">
        {alerts.length === 0 ? <p className="muted">{t('noAlerts')}</p> : (
          <ul className="alert-list">
            {alerts.map((a) => (
              <li key={a.id} className={a.level}>
                {a.truckId ? <Link to={`/trucks/${a.truckId}`}>{t(a.key, a.vars)}</Link> : t(a.key, a.vars)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
