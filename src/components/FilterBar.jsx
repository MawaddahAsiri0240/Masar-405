import { useLang } from '../context/i18n';

// Reusable search box + status dropdown, used on the Trucks and Trips pages
export default function FilterBar({ query, onQuery, placeholder, status, onStatus, options, count, total }) {
  const { t } = useLang();
  return (
    <div className="filter-bar" role="search">
      <input
        type="search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={t('search')}
      />
      <select value={status} onChange={(e) => onStatus(e.target.value)} aria-label={t('status')}>
        <option value="all">{t('allStatuses')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <span className="muted small" aria-live="polite">{t('showing', { n: count, total })}</span>
    </div>
  );
}
