import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldCheck } from 'lucide-react';

export default function AuthLayout() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  if (accessToken) return <Navigate to="/dashboard" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/10 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold">VPN Admin</span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
