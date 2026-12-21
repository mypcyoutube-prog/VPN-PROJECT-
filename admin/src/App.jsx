import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import AuthLayout from '@/components/Layouts/Auth/AuthLayout';
import Login from '@/components/Layouts/Auth/Login';
import DashboardLayout from '@/components/Layouts/Dashboard/DashboardLayout';
import Dashboard from '@/components/Layouts/Dashboard/pages/Dashboard';
import Servers from '@/components/Layouts/Dashboard/pages/Servers';
import FreeSources from '@/components/Layouts/Dashboard/pages/FreeSources';
import AdsConfig from '@/components/Layouts/Dashboard/pages/AdsConfig';
import AppConfig from '@/components/Layouts/Dashboard/pages/AppConfig';
import Users from '@/components/Layouts/Dashboard/pages/Users';
import Plans from '@/components/Layouts/Dashboard/pages/Plans';
import Analytics from '@/components/Layouts/Dashboard/pages/Analytics';
import Profile from '@/components/Layouts/Dashboard/pages/Profile';
import Setting from '@/components/Layouts/Dashboard/pages/Setting';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/servers" element={<Servers />} />
          <Route path="/sources" element={<FreeSources />} />
          <Route path="/ads-config" element={<AdsConfig />} />
          <Route path="/app-config" element={<AppConfig />} />
          <Route path="/users" element={<Users />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Setting />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
