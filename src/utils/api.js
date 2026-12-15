// External APIs (free, no API key needed)
// - OSRM: road route distance, duration and geometry
// - Open-Meteo: current weather at the destination

const haversineKm = (a, b) => {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

async function fetchWithTimeout(url, ms = 8000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

export async function getRoute(from, to) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  try {
    const data = await fetchWithTimeout(url);
    const r = data.routes?.[0];
    if (!r) throw new Error('No route');
    return {
      distanceKm: Math.round(r.distance / 1000),
      // trucks are slower than cars: add 25% to the car estimate
      durationH: +((r.duration / 3600) * 1.25).toFixed(1),
      path: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      fallback: false,
    };
  } catch {
    const km = Math.round(haversineKm(from, to) * 1.25);
    return {
      distanceKm: km,
      durationH: +(km / 80).toFixed(1),
      path: [[from.lat, from.lng], [to.lat, to.lng]],
      fallback: true,
    };
  }
}

export async function getWeather(city) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,wind_speed_10m,precipitation`;
  try {
    const data = await fetchWithTimeout(url);
    const c = data.current;
    return { temp: c.temperature_2m, wind: c.wind_speed_10m, rain: c.precipitation };
  } catch {
    return null;
  }
}
