import { useLang } from '../context/i18n';

const cls = { READY: 'ok', CHECK: 'warn', NOT_READY: 'bad', active: 'info', completed: 'ok', delayed: 'bad' };

export default function Badge({ value, label }) {
  const { t } = useLang();
  return <span className={`badge ${cls[value] ?? ''}`}>{label ?? t(value)}</span>;
}
