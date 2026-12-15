import { useState } from 'react';
import { useLang } from '../context/i18n';
import { useStore } from '../context/store';

const empty = { name: '', email: '', password: '', role: 'manager' };

export default function Users() {
  const { t } = useLang();
  const { users, addUser, deleteUser, user, resetDemo } = useStore();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) return setError(t('required'));
    if (!addUser({ ...form, email: form.email.trim() })) return setError(t('userExists'));
    setForm(empty);
    setError('');
  };

  return (
    <>
      <div className="row between">
        <h1>{t('users')}</h1>
        <button className="btn ghost" onClick={resetDemo}>{t('resetDemo')}</button>
      </div>
      <p className="muted">{t('adminOnlyNote')}</p>

      <form className="card form-grid" onSubmit={submit}>
        <label>{t('name')}<input value={form.name} onChange={set('name')} /></label>
        <label>{t('email')}<input type="email" value={form.email} onChange={set('email')} /></label>
        <label>{t('password')}<input type="password" value={form.password} onChange={set('password')} /></label>
        <label>{t('role')}
          <select value={form.role} onChange={set('role')}>
            {['admin', 'manager', 'technician'].map((r) => <option key={r} value={r}>{t(`role_${r}`)}</option>)}
          </select>
        </label>
        <div className="full">
          {error && <div className="error" role="alert">{error}</div>}
          <button className="btn primary">+ {t('addUser')}</button>
        </div>
      </form>

      <div className="card table-wrap">
        <table>
          <thead><tr><th>{t('name')}</th><th>{t('email')}</th><th>{t('role')}</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td dir="ltr">{u.email}</td>
                <td>{t(`role_${u.role}`)}</td>
                <td>{u.id !== user.id && <button className="btn small danger" onClick={() => deleteUser(u.id)}>{t('delete')}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
