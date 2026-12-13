// Role-based access control: which roles can open each page
export const ACCESS = {
  dashboard: ['admin', 'manager', 'technician'],
  trucks: ['admin', 'manager', 'technician'],
  tripCheck: ['admin', 'manager'],
  trips: ['admin', 'manager'],
  maintenance: ['admin', 'technician'],
  alerts: ['admin', 'manager', 'technician'],
  users: ['admin'],
};
