const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();
const daysAgo = (d) => hoursAgo(d * 24);

export const seedUsers = [
  { id: 'u1', name: 'Admin', email: 'admin@masar.sa', password: 'admin123', role: 'admin' },
  { id: 'u2', name: 'Fleet Manager', email: 'manager@masar.sa', password: 'manager123', role: 'manager' },
  { id: 'u3', name: 'Technician', email: 'tech@masar.sa', password: 'tech123', role: 'technician' },
];

export const seedTrucks = [
  {
    id: 't1', plate: 'ABC 1234', model: 'Volvo FH16', year: 2019,
    odometer: 412300, lastServiceOdometer: 405000, serviceInterval: 15000,
    faults: [],
  },
  {
    id: 't2', plate: 'DHR 5521', model: 'Mercedes-Benz Actros', year: 2017,
    odometer: 655800, lastServiceOdometer: 642900, serviceInterval: 15000,
    faults: [{ id: 'f1', desc: 'Brake pad wear', severity: 'medium', date: daysAgo(3), open: true }],
  },
  {
    id: 't3', plate: 'KSA 7780', model: 'MAN TGX', year: 2021,
    odometer: 198400, lastServiceOdometer: 197100, serviceInterval: 20000,
    faults: [],
  },
  {
    id: 't4', plate: 'JED 3409', model: 'Scania R450', year: 2015,
    odometer: 890200, lastServiceOdometer: 875600, serviceInterval: 15000,
    faults: [{ id: 'f2', desc: 'Coolant leak', severity: 'critical', date: daysAgo(1), open: true }],
  },
  {
    id: 't5', plate: 'RYD 6612', model: 'Isuzu FVR', year: 2020,
    odometer: 301000, lastServiceOdometer: 293500, serviceInterval: 10000,
    faults: [],
  },
];

export const seedTrips = [
  {
    id: 'TR-1001', truckId: 't1', driver: 'Ahmed Saleh',
    origin: 'jeddah', destination: 'riyadh', roadType: 'highway',
    distanceKm: 949, durationH: 10.5, decision: 'READY', risk: 38,
    startedAt: hoursAgo(16), status: 'active',
  },
  {
    id: 'TR-1000', truckId: 't3', driver: 'Fahad Omar',
    origin: 'jeddah', destination: 'makkah', roadType: 'highway',
    distanceKm: 86, durationH: 1.2, decision: 'READY', risk: 12,
    startedAt: daysAgo(2), completedAt: daysAgo(2), status: 'completed',
  },
];

export const seedMaintenance = [
  { id: 'm1', truckId: 't3', date: daysAgo(6), by: 'Technician', notes: 'Oil and filter change, tyre inspection', odometer: 197100 },
  { id: 'm2', truckId: 't1', date: daysAgo(20), by: 'Technician', notes: 'Full periodic service', odometer: 405000 },
];
