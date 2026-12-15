// Shared formatting helpers used across pages

const locale = (lang) => (lang === 'ar' ? 'ar-SA' : 'en-GB');

export const formatDate = (d, lang) => new Date(d).toLocaleDateString(locale(lang));

export const formatDateTime = (d, lang) =>
  new Date(d).toLocaleString(locale(lang), { dateStyle: 'short', timeStyle: 'short' });

// Case-insensitive "contains" check for search boxes
export const matches = (query, ...fields) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f ?? '').toLowerCase().includes(q));
};
