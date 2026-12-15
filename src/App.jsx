import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LangProvider } from './context/i18n';
import { StoreProvider, useStore } from './context/store';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Trucks from './pages/Trucks';
import TruckDetails from './pages/TruckDetails';
import TripCheck from './pages/TripCheck';
import Trips from './pages/Trips';
import Maintenance from './pages/Maintenance';
import Alerts from './pages/Alerts';
import Users from './pages/Users';
import NotFound from './pages/NotFound';
import { ACCESS } from './utils/access';


function Guard({ page, children }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!ACCESS[page].includes(user.role)) return <NotFound noAccess />;
  return children;
}

function AppRoutes() {
  const { user } = useStore();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route index element={<Guard page="dashboard"><Dashboard /></Guard>} />
        <Route path="trucks" element={<Guard page="trucks"><Trucks /></Guard>} />
        <Route path="trucks/:id" element={<Guard page="trucks"><TruckDetails /></Guard>} />
        <Route path="trip-check" element={<Guard page="tripCheck"><TripCheck /></Guard>} />
        <Route path="trips" element={<Guard page="trips"><Trips /></Guard>} />
        <Route path="maintenance" element={<Guard page="maintenance"><Maintenance /></Guard>} />
        <Route path="alerts" element={<Guard page="alerts"><Alerts /></Guard>} />
        <Route path="users" element={<Guard page="users"><Users /></Guard>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <LangProvider>
      <StoreProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </StoreProvider>
    </LangProvider>
  );
}
