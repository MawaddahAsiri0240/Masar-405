import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { seedMaintenance, seedTrips, seedTrucks, seedUsers } from '../data/seed';
import { kmSinceService } from '../utils/readiness';

const KEY = 'masar_data_v1';
const SESSION = 'masar_session';
const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const fresh = () => ({ users: seedUsers, trucks: seedTrucks, trips: seedTrips, maintenance: seedMaintenance });

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return fresh();
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(load);
  const [userId, setUserId] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data]);

  const user = data.users.find((u) => u.id === userId) || null;

  const updateTruck = (id, fn) =>
    setData((d) => ({ ...d, trucks: d.trucks.map((t) => (t.id === id ? fn(t) : t)) }));

  const api = {
    ...data,
    user,
    login(email, password) {
      const u = data.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
      if (!u) return false;
      setUserId(u.id);
      try { sessionStorage.setItem(SESSION, u.id); } catch { /* ignore */ }
      return true;
    },
    logout() {
      setUserId(null);
      try { sessionStorage.removeItem(SESSION); } catch { /* ignore */ }
    },
    addUser(u) {
      if (data.users.some((x) => x.email.toLowerCase() === u.email.toLowerCase())) return false;
      setData((d) => ({ ...d, users: [...d.users, { ...u, id: uid('u') }] }));
      return true;
    },
    deleteUser(id) {
      setData((d) => ({ ...d, users: d.users.filter((u) => u.id !== id) }));
    },
    addTruck(t) {
      setData((d) => ({ ...d, trucks: [...d.trucks, { ...t, id: uid('t'), faults: [] }] }));
    },
    deleteTruck(id) {
      setData((d) => ({ ...d, trucks: d.trucks.filter((t) => t.id !== id) }));
    },
    reportFault(truckId, desc, severity) {
      updateTruck(truckId, (t) => ({
        ...t,
        faults: [...t.faults, { id: uid('f'), desc, severity, date: new Date().toISOString(), open: true }],
      }));
    },
    resolveFault(truckId, faultId) {
      updateTruck(truckId, (t) => ({
        ...t,
        faults: t.faults.map((f) => (f.id === faultId ? { ...f, open: false } : f)),
      }));
    },
    recordMaintenance(truckId, notes) {
      // New baseline: service counter resets and open faults are closed
      setData((d) => {
        const truck = d.trucks.find((t) => t.id === truckId);
        return {
          ...d,
          trucks: d.trucks.map((t) =>
            t.id === truckId
              ? { ...t, lastServiceOdometer: t.odometer, faults: t.faults.map((f) => ({ ...f, open: false })) }
              : t,
          ),
          maintenance: [
            { id: uid('m'), truckId, date: new Date().toISOString(), by: user?.name ?? '-', notes, odometer: truck.odometer },
            ...d.maintenance,
          ],
        };
      });
    },
    startTrip(trip) {
      const id = `TR-${1000 + data.trips.length + 1}`;
      setData((d) => ({
        ...d,
        trips: [{ ...trip, id, startedAt: new Date().toISOString(), status: 'active' }, ...d.trips],
      }));
      return id;
    },
    completeTrip(tripId) {
      setData((d) => {
        const trip = d.trips.find((x) => x.id === tripId);
        return {
          ...d,
          trips: d.trips.map((x) => (x.id === tripId ? { ...x, status: 'completed', completedAt: new Date().toISOString() } : x)),
          trucks: d.trucks.map((t) => (t.id === trip.truckId ? { ...t, odometer: t.odometer + trip.distanceKm } : t)),
        };
      });
    },
    resetDemo() {
      setData(fresh());
    },
  };

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

export const isDelayed = (trip) =>
  trip.status === 'active' && Date.now() > new Date(trip.startedAt).getTime() + trip.durationH * 1.2 * 3600_000;

export function useAlerts() {
  const { trucks, trips } = useStore();
  return useMemo(() => {
    const out = [];
    for (const trip of trips) {
      if (isDelayed(trip)) out.push({ id: `d-${trip.id}`, level: 'danger', key: 'alert_delay', vars: { trip: trip.id } });
    }
    for (const t of trucks) {
      for (const f of t.faults) {
        if (f.open && f.severity === 'critical')
          out.push({ id: `c-${f.id}`, level: 'danger', key: 'alert_critical', vars: { plate: t.plate, desc: f.desc }, truckId: t.id });
      }
      const usage = kmSinceService(t) / t.serviceInterval;
      if (usage >= 1) out.push({ id: `s-${t.id}`, level: 'danger', key: 'alert_service', vars: { plate: t.plate }, truckId: t.id });
      else if (usage >= 0.85) out.push({ id: `s-${t.id}`, level: 'warning', key: 'alert_service_soon', vars: { plate: t.plate }, truckId: t.id });
    }
    return out;
  }, [trucks, trips]);
}
