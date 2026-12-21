import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import DataTable from '@/components/common/DataTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fetchUsers, setUserTier } from '@/Redux/Slices/UserSlice';
import { formatDate } from '@/lib/utils';

export default function Users() {
  const dispatch = useDispatch();
  const { items, total, page, limit, status } = useSelector((state) => state.users);

  const [filters, setFilters] = useState({ search: '', tier: 'all' });
  const [expiryUser, setExpiryUser] = useState(null);
  const [premiumUntil, setPremiumUntil] = useState('');

  const query = {
    search: filters.search || undefined,
    tier: filters.tier === 'all' ? undefined : filters.tier,
    page,
    limit,
  };

  useEffect(() => {
    dispatch(fetchUsers({ ...query, page: 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, filters]);

  const changeTier = async (user, tier, premiumUntilValue) => {
    const action = await dispatch(
      setUserTier({
        id: user.id,
        data: { tier, ...(tier === 'PREMIUM' ? { premiumUntil: premiumUntilValue } : {}) },
      })
    );
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success(`User is now ${tier}`);
      setExpiryUser(null);
    } else {
      toast.error(action.payload);
    }
  };

  const columns = [
    {
      key: 'deviceId',
      header: 'Device ID',
      render: (row) => <span className="font-mono text-xs">{row.deviceId.slice(0, 18)}…</span>,
    },
    { key: 'email', header: 'Email', render: (row) => row.email || '—' },
    {
      key: 'tier',
      header: 'Tier',
      render: (row) => (
        <Badge variant={row.tier === 'PREMIUM' ? 'default' : 'secondary'}>{row.tier}</Badge>
      ),
    },
    { key: 'premiumUntil', header: 'Premium until', render: (row) => formatDate(row.premiumUntil) },
    { key: 'createdAt', header: 'Joined', render: (row) => formatDate(row.createdAt) },
    {
      key: 'connections',
      header: 'Connections',
      render: (row) => row._count?.connectionLogs ?? 0,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.tier === 'FREE' ? (
            <Button size="sm" variant="outline" onClick={() => setExpiryUser(row)}>
              Upgrade
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => changeTier(row, 'FREE')}>
              Downgrade
            </Button>
          )}
          {row.tier === 'PREMIUM' && (
            <Button size="sm" variant="ghost" onClick={() => setExpiryUser(row)}>
              Set expiry
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Users</h1>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search device ID or email…"
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="w-64"
        />
        <Select value={filters.tier} onValueChange={(tier) => setFilters({ ...filters, tier })}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All tiers</SelectItem>
            <SelectItem value="FREE">Free</SelectItem>
            <SelectItem value="PREMIUM">Premium</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <DataTable columns={columns} data={items} loading={status === 'loading'} emptyMessage="No users found" />
      </Card>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Total: {total}</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => dispatch(fetchUsers({ ...query, page: page - 1 }))}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page * limit >= total}
            onClick={() => dispatch(fetchUsers({ ...query, page: page + 1 }))}
          >
            Next
          </Button>
        </div>
      </div>

      <Dialog open={Boolean(expiryUser)} onOpenChange={(open) => !open && setExpiryUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set premium expiry</DialogTitle>
          </DialogHeader>
          <div className="grid gap-1">
            <Label>Premium until (date & time)</Label>
            <Input
              type="datetime-local"
              value={premiumUntil}
              onChange={(e) => setPremiumUntil(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExpiryUser(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!premiumUntil) {
                  toast.error('Pick a date and time');
                  return;
                }
                changeTier(expiryUser, 'PREMIUM', new Date(premiumUntil).toISOString());
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
