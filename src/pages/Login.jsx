import { useState } from 'react';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';

const demo = [
  ['admin@masar.sa', 'admin123', 'role_admin'],
  ['manager@masar.sa', 'manager123', 'role_manager'],
  ['tech@masar.sa', 'tech123', 'role_technician'],
];

export default function Login() {
  const { t, toggle } = useLang();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!login(email, password)) setError(t('loginError'));
  };

  return (
    <div className="login-page">
      <button className="btn ghost lang-switch" onClick={toggle}>{t('language')}</button>
      <form className="card login-card" onSubmit={submit}>
        <div className="brand big">
          <span className="logo">M</span>
          <span>{t('appName')}</span>
        </div>
        <p className="muted">{t('tagline')}</p>
        <label>
          {t('email')}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          {t('password')}
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="btn primary" type="submit">{t('login')}</button>

        <div className="demo">
          <div className="muted small">{t('demoAccounts')}</div>
          {demo.map(([em, pw, role]) => (
            <button type="button" key={em} className="demo-btn" onClick={() => { setEmail(em); setPassword(pw); setError(''); }}>
              <strong>{t(role)}</strong>
              <span className="small muted" dir="ltr">{em} / {pw}</span>
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
