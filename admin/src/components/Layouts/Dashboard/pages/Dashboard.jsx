import { useEffect, useState } from 'react';
import { Activity, Server, Users, Zap } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import analyticsService from '@/services/analytics';
import serversService from '@/services/servers';
import { errorMessage } from '@/services/api';
import { toast } from 'sonner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [serverStats, setServerStats] = useState({ total: 0, active: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.get({ days: 14 }),
      serversService.list({ page: 1, limit: 1 }),
      serversService.list({ page: 1, limit: 1, isActive: 'true' }),
    ])
      .then(([analytics, allServers, activeServers]) => {
        setData(analytics);
        setServerStats({ total: allServers.total, active: activeServers.total });
      })
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Servers" value={serverStats.total} icon={Server} loading={loading} />
        <StatCard title="Active Servers" value={serverStats.active} icon={Zap} loading={loading} />
        <StatCard
          title="Online Users (24h)"
          value={data?.stats.activeUsers24h}
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="Connections Today"
          value={data?.stats.connectionsToday}
          icon={Activity}
          loading={loading}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Connections per day (14 days)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={256}>
                <AreaChart data={data?.connectionsPerDay || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Users by country</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={256}>
                <BarChart data={data?.connectionsPerCountry || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="countryCode" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
