import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import DataTable from '@/components/common/DataTable';
import ConfirmDialog from '@/components/common/ConfirmDialog';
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
import { Textarea } from '@/components/ui/textarea';
import {
  bulkSetServerActive,
  createServer,
  deleteServer,
  fetchServers,
  setServerActive,
  setServerTier,
  updateServer,
} from '@/Redux/Slices/ServerSlice';

const emptyForm = {
  name: '',
  country: '',
  countryCode: '',
  ip: '',
  port: '',
  protocol: 'OPENVPN',
  tier: 'PREMIUM',
  config: '',
  username: '',
  password: '',
};

export default function Servers() {
  const dispatch = useDispatch();
  const { items, total, page, limit, status } = useSelector((state) => state.servers);

  const [filters, setFilters] = useState({ search: '', countryCode: '', tier: 'all', source: 'all', isActive: 'all' });
  const [selectedIds, setSelectedIds] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const query = {
    search: filters.search || undefined,
    countryCode: filters.countryCode || undefined,
    tier: filters.tier === 'all' ? undefined : filters.tier,
    source: filters.source === 'all' ? undefined : filters.source,
    isActive: filters.isActive === 'all' ? undefined : filters.isActive,
    page,
    limit,
  };

  useEffect(() => {
    dispatch(fetchServers({ ...query, page: 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, filters]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (server) => {
    setEditing(server);
    setForm({
      name: server.name,
      country: server.country,
      countryCode: server.countryCode,
      ip: server.ip,
      port: server.port ?? '',
      protocol: server.protocol,
      tier: server.tier,
      config: server.config,
      username: server.username ?? '',
      password: server.password ?? '',
    });
    setDialogOpen(true);
  };

  const onSave = async () => {
    setSaving(true);
    const payload = { ...form, port: form.port === '' ? null : Number(form.port) };
    const action = editing
      ? await dispatch(updateServer({ id: editing.id, data: payload }))
      : await dispatch(createServer(payload));
    setSaving(false);
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success(editing ? 'Server updated' : 'Server created');
      setDialogOpen(false);
    } else {
      toast.error(action.payload);
    }
  };

  const onDelete = async () => {
    const action = await dispatch(deleteServer(deleting.id));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Server deleted');
      setDeleting(null);
    } else {
      toast.error(action.payload);
    }
  };

  const onBulk = async (isActive) => {
    const action = await dispatch(bulkSetServerActive({ ids: selectedIds, isActive }));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success(`${selectedIds.length} server(s) updated`);
      setSelectedIds([]);
    } else {
      toast.error(action.payload);
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    {
      key: 'country',
      header: 'Country',
      render: (row) => `${row.country} (${row.countryCode})`,
    },
    { key: 'ip', header: 'IP' },
    {
      key: 'tier',
      header: 'Tier',
      render: (row) => (
        <Badge variant={row.tier === 'PREMIUM' ? 'default' : 'secondary'}>{row.tier}</Badge>
      ),
    },
    { key: 'source', header: 'Source' },
    {
      key: 'latencyMs',
      header: 'Latency',
      render: (row) =>
        row.latencyMs != null ? (
          <Badge variant={row.latencyMs < 150 ? 'success' : 'secondary'}>{row.latencyMs} ms</Badge>
        ) : (
          '—'
        ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'destructive'}>
          {row.isActive ? 'Active' : 'Disabled'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              dispatch(setServerActive({ id: row.id, isActive: !row.isActive })).then((action) => {
                if (action.meta.requestStatus === 'rejected') toast.error(action.payload);
              })
            }
          >
            {row.isActive ? 'Disable' : 'Enable'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              dispatch(setServerTier({ id: row.id, tier: row.tier === 'FREE' ? 'PREMIUM' : 'FREE' })).then(
                (action) => {
                  if (action.meta.requestStatus === 'rejected') toast.error(action.payload);
                }
              )
            }
          >
            {row.tier === 'FREE' ? 'Make Premium' : 'Make Free'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleting(row)}>
            <Trash2 className="h-3 w-3 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Servers</h1>
        <Button onClick={openCreate}>Add server</Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Search name, country, IP…"
          value={filters.search}
          onChange={(event) => setFilters({ ...filters, search: event.target.value })}
          className="w-56"
        />
        <Input
          placeholder="Country code"
          value={filters.countryCode}
          onChange={(event) => setFilters({ ...filters, countryCode: event.target.value })}
          className="w-32"
          maxLength={2}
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
        <Select value={filters.source} onValueChange={(source) => setFilters({ ...filters, source })}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All sources</SelectItem>
            <SelectItem value="VPNGATE">VPN Gate</SelectItem>
            <SelectItem value="MANUAL">Manual</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.isActive} onValueChange={(isActive) => setFilters({ ...filters, isActive })}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Disabled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
          <Button size="sm" variant="outline" onClick={() => onBulk(true)}>
            Enable
          </Button>
          <Button size="sm" variant="outline" onClick={() => onBulk(false)}>
            Disable
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>
            Clear
          </Button>
        </div>
      )}

      <Card>
        <DataTable
          columns={columns}
          data={items}
          loading={status === 'loading'}
          selectedIds={selectedIds}
          onSelect={setSelectedIds}
          emptyMessage="No servers found"
        />
      </Card>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Total: {total}</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => dispatch(fetchServers({ ...query, page: page - 1 }))}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page * limit >= total}
            onClick={() => dispatch(fetchServers({ ...query, page: page + 1 }))}
          >
            Next
          </Button>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit server' : 'Add server'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label>Country</Label>
                <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label>Country code</Label>
                <Input
                  value={form.countryCode}
                  maxLength={2}
                  onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label>IP</Label>
                <Input value={form.ip} onChange={(e) => setForm({ ...form, ip: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label>Port</Label>
                <Input
                  type="number"
                  value={form.port}
                  onChange={(e) => setForm({ ...form, port: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label>Protocol</Label>
                <Select
                  value={form.protocol}
                  onValueChange={(protocol) => setForm({ ...form, protocol })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPENVPN">OpenVPN</SelectItem>
                    <SelectItem value="WIREGUARD">WireGuard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1">
                <Label>Tier</Label>
                <Select value={form.tier} onValueChange={(tier) => setForm({ ...form, tier })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FREE">Free</SelectItem>
                    <SelectItem value="PREMIUM">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-1">
              <Label>Config</Label>
              <Textarea
                rows={5}
                value={form.config}
                onChange={(e) => setForm({ ...form, config: e.target.value })}
                placeholder="Full VPN config text (OpenVPN profile or WireGuard config)"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label>Username</Label>
                <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label>Password</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete server?"
        description={deleting ? `This will permanently delete ${deleting.name} (${deleting.ip}).` : ''}
        onConfirm={onDelete}
      />
    </div>
  );
}
