import { Link } from 'react-router-dom';
import { useLang } from '../context/i18n';

export default function NotFound({ noAccess }) {
  const { t } = useLang();
  return (
    <section className="card center">
      <h2>{t(noAccess ? 'noAccess' : 'notFound')}</h2>
      <Link className="btn primary" to="/">{t('dashboard')}</Link>
    </section>
  );
}
