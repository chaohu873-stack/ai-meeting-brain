import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Meetings from './pages/Meetings';
import MeetingDetail from './pages/MeetingDetail';
import CalendarPage from './pages/Calendar';
import Decisions from './pages/Decisions';
import Todos from './pages/Todos';
import SettingsPage from './pages/Settings';
import Guide from './pages/Guide';

function RequireAuth() {
  const auth = sessionStorage.getItem('auth');
  if (!auth) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="meetings" element={<Meetings />} />
            <Route path="meetings/:id" element={<MeetingDetail />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="decisions" element={<Decisions />} />
            <Route path="todos" element={<Todos />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="guide" element={<Guide />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
