import { NavLink, Outlet } from 'react-router-dom';
import { useLang } from '../context/i18n';
import { useAlerts, useStore } from '../context/store';
import { ACCESS } from '../utils/access';

const links = [
  { to: '/', key: 'dashboard', page: 'dashboard', icon: '◧' },
  { to: '/trucks', key: 'trucks', page: 'trucks', icon: '⛟' },
  { to: '/trip-check', key: 'tripCheck', page: 'tripCheck', icon: '✓' },
  { to: '/trips', key: 'trips', page: 'trips', icon: '⇄' },
  { to: '/maintenance', key: 'maintenance', page: 'maintenance', icon: '⚙' },
  { to: '/alerts', key: 'alerts', page: 'alerts', icon: '!' },
  { to: '/users', key: 'users', page: 'users', icon: '◉' },
];

export default function Layout() {
  const { t, toggle } = useLang();
  const { user, logout } = useStore();
  const alerts = useAlerts();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">M</span>
          <span>{t('appName')}</span>
        </div>
        <nav aria-label={t('appName')}>
          {links
            .filter((l) => ACCESS[l.page].includes(user.role))
            .map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className="navlink">
                <span className="icon" aria-hidden="true">{l.icon}</span>
                <span>{t(l.key)}</span>
                {l.key === 'alerts' && alerts.length > 0 && <span className="count">{alerts.length}</span>}
              </NavLink>
            ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div>
            <strong>{user.name}</strong>
            <span className="muted"> · {t(`role_${user.role}`)}</span>
          </div>
          <div className="row">
            <button className="btn ghost" onClick={toggle}>{t('language')}</button>
            <button className="btn ghost" onClick={logout}>{t('logout')}</button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
