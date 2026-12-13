export const cities = [
  { id: 'jeddah', ar: 'جدة', en: 'Jeddah', lat: 21.5433, lng: 39.1728 },
  { id: 'makkah', ar: 'مكة المكرمة', en: 'Makkah', lat: 21.3891, lng: 39.8579 },
  { id: 'madinah', ar: 'المدينة المنورة', en: 'Madinah', lat: 24.5247, lng: 39.5692 },
  { id: 'riyadh', ar: 'الرياض', en: 'Riyadh', lat: 24.7136, lng: 46.6753 },
  { id: 'dammam', ar: 'الدمام', en: 'Dammam', lat: 26.4207, lng: 50.0888 },
  { id: 'jubail', ar: 'الجبيل', en: 'Jubail', lat: 27.0046, lng: 49.6460 },
  { id: 'taif', ar: 'الطائف', en: 'Taif', lat: 21.2703, lng: 40.4158 },
  { id: 'yanbu', ar: 'ينبع', en: 'Yanbu', lat: 24.0895, lng: 38.0618 },
  { id: 'tabuk', ar: 'تبوك', en: 'Tabuk', lat: 28.3835, lng: 36.5662 },
  { id: 'abha', ar: 'أبها', en: 'Abha', lat: 18.2164, lng: 42.5053 },
  { id: 'jazan', ar: 'جازان', en: 'Jazan', lat: 16.8892, lng: 42.5511 },
  { id: 'buraidah', ar: 'بريدة', en: 'Buraidah', lat: 26.3592, lng: 43.9818 },
  { id: 'hail', ar: 'حائل', en: 'Hail', lat: 27.5114, lng: 41.7208 },
  { id: 'najran', ar: 'نجران', en: 'Najran', lat: 17.5656, lng: 44.2289 },
];

export const cityById = (id) => cities.find((c) => c.id === id);
export const cityName = (id, lang) => cityById(id)?.[lang] ?? id;
export const routeLabel = (o, d, lang) => `${cityName(o, lang)} ${lang === 'ar' ? '←' : '→'} ${cityName(d, lang)}`;
