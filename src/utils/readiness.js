// Rule-based readiness model (simplified version of the Masar graduation project idea).
// Wear is estimated from distance and road type, compared with the truck's
// baseline recorded at its last periodic maintenance.

export const ROAD_FACTOR = { highway: 1.0, urban: 1.2, mountain: 1.4, desert: 1.5 };

export const kmSinceService = (t) => t.odometer - t.lastServiceOdometer;

export function truckHealth(truck) {
  const usage = kmSinceService(truck) / truck.serviceInterval;
  const age = new Date().getFullYear() - truck.year;
  const open = truck.faults.filter((f) => f.open);
  let score = 100;
  score -= Math.min(usage, 1.3) * 40;
  score -= Math.max(0, age - 5) * 2;
  for (const f of open) score -= f.severity === 'critical' ? 35 : f.severity === 'medium' ? 12 : 5;
  return Math.max(0, Math.round(score));
}

export function truckStatus(truck) {
  const hasCritical = truck.faults.some((f) => f.open && f.severity === 'critical');
  const usage = kmSinceService(truck) / truck.serviceInterval;
  const h = truckHealth(truck);
  if (hasCritical || usage >= 1 || h < 45) return 'NOT_READY';
  if (usage >= 0.85 || h < 70) return 'CHECK';
  return 'READY';
}

export function assessTrip({ truck, distanceKm, roadType, weather }) {
  const reasons = [];
  const recs = [];
  const add = (list, ar, en) => list.push({ ar, en });

  const effectiveKm = Math.round(distanceKm * ROAD_FACTOR[roadType]);
  const projected = kmSinceService(truck) + effectiveKm;
  const usage = projected / truck.serviceInterval;
  const age = new Date().getFullYear() - truck.year;
  const open = truck.faults.filter((f) => f.open);
  const critical = open.filter((f) => f.severity === 'critical');

  let risk = Math.min(usage, 1.4) * 55;
  add(reasons, `الاستهلاك المتوقع بعد الرحلة ${Math.round(usage * 100)}% من فترة الصيانة`,
    `Projected wear after trip: ${Math.round(usage * 100)}% of service interval`);

  if (ROAD_FACTOR[roadType] > 1) {
    add(reasons, `نوع الطريق يرفع الاستهلاك الفعلي إلى ${effectiveKm} كم`,
      `Road type raises effective wear to ${effectiveKm} km`);
  }

  if (age > 5) {
    risk += (age - 5) * 2;
    add(reasons, `عمر الشاحنة ${age} سنوات`, `Truck age: ${age} years`);
  }

  for (const f of open) {
    risk += f.severity === 'critical' ? 40 : f.severity === 'medium' ? 12 : 4;
    add(reasons, `عطل مفتوح: ${f.desc}`, `Open fault: ${f.desc}`);
  }

  if (distanceKm > 600) {
    risk += 6;
    add(reasons, 'رحلة طويلة تتجاوز 600 كم', 'Long trip over 600 km');
    add(recs, 'جدولة استراحة للسائق كل 4 ساعات', 'Schedule a driver rest stop every 4 hours');
  }

  if (weather) {
    if (weather.temp >= 45) {
      risk += 8;
      add(reasons, `حرارة مرتفعة عند الوجهة (${weather.temp}°)`, `High temperature at destination (${weather.temp}°)`);
      add(recs, 'فحص نظام التبريد وضغط الإطارات', 'Check cooling system and tyre pressure');
    }
    if (weather.wind >= 45) {
      risk += 10;
      add(reasons, `رياح قوية (${weather.wind} كم/س)`, `Strong wind (${weather.wind} km/h)`);
      add(recs, 'تأجيل الرحلة أو تخفيف الحمولة', 'Delay the trip or reduce the load');
    }
    if (weather.rain >= 2) {
      risk += 8;
      add(reasons, 'أمطار عند الوجهة', 'Rain at destination');
      add(recs, 'فحص الفرامل والمساحات قبل الانطلاق', 'Check brakes and wipers before departure');
    }
  }

  risk = Math.min(100, Math.round(risk));

  let decision = 'READY';
  if (critical.length || usage >= 1.1 || risk >= 70) decision = 'NOT_READY';
  else if (usage >= 0.9 || risk >= 45 || open.length) decision = 'CHECK';

  if (decision === 'NOT_READY') {
    add(recs, 'إرسال الشاحنة للصيانة واختيار شاحنة بديلة', 'Send truck to maintenance and assign another truck');
  } else if (decision === 'CHECK') {
    add(recs, 'فحص من الفني قبل الانطلاق', 'Technician inspection before departure');
  } else {
    add(recs, 'الشاحنة جاهزة للرحلة', 'Truck is cleared for the trip');
  }

  return { decision, risk, reasons, recs, effectiveKm };
}
