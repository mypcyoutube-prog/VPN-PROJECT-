import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { fetchSources, syncSourcesNow, updateSource } from '@/Redux/Slices/SourceSlice';
import { errorMessage } from '@/services/api';
import { formatDate as format } from '@/lib/utils';

export default function FreeSources() {
  const dispatch = useDispatch();
  const { items, status, syncing, syncResult } = useSelector((state) => state.sources);
  const source = items.find((item) => item.type === 'VPNGATE');

  const [form, setForm] = useState({ isEnabled: true, syncIntervalMin: 60, countryFilter: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchSources());
  }, [dispatch]);

  useEffect(() => {
    if (source) {
      setForm({
        isEnabled: source.isEnabled,
        syncIntervalMin: source.syncIntervalMin,
        countryFilter: source.countryFilter ?? '',
      });
    }
  }, [source]);

  const onSave = async () => {
    if (!source) return;
    setSaving(true);
    const action = await dispatch(
      updateSource({
        id: source.id,
        data: {
          isEnabled: form.isEnabled,
          syncIntervalMin: Number(form.syncIntervalMin),
          countryFilter: form.countryFilter.trim() || null,
        },
      })
    );
    setSaving(false);
    if (action.meta.requestStatus === 'fulfilled') toast.success('Source settings saved');
    else toast.error(action.payload);
  };

  const onSyncNow = async () => {
    if (!source) return;
    const action = await dispatch(syncSourcesNow(source.id));
    if (action.meta.requestStatus === 'fulfilled') {
      toast.success('Sync finished');
      dispatch(fetchSources());
    } else {
      toast.error(action.payload || errorMessage(action.error));
    }
  };

  if (status === 'loading' && !source) {
    return <Skeleton className="h-64 w-full max-w-2xl" />;
  }

  if (!source) {
    return <p className="text-muted-foreground">No VPN Gate source configured.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Free Sources</h1>

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{source.name}</CardTitle>
            <Badge variant={source.isEnabled ? 'success' : 'secondary'}>
              {source.isEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          <CardDescription>
            Automatically imports free servers from the public VPN Gate list.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="source-enabled">Sync enabled</Label>
            <Switch
              id="source-enabled"
              checked={form.isEnabled}
              onCheckedChange={(isEnabled) => setForm({ ...form, isEnabled })}
            />
          </div>

          <div className="grid gap-1">
            <Label>Sync interval (minutes)</Label>
            <Input
              type="number"
              min={1}
              value={form.syncIntervalMin}
              onChange={(e) => setForm({ ...form, syncIntervalMin: e.target.value })}
            />
          </div>

          <div className="grid gap-1">
            <Label>Country filter (comma-separated codes, empty = all)</Label>
            <Input
              value={form.countryFilter}
              placeholder="US, DE, GB"
              onChange={(e) => setForm({ ...form, countryFilter: e.target.value })}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={onSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save settings'}
            </Button>
            <Button variant="outline" onClick={onSyncNow} disabled={syncing}>
              <RefreshCw className={syncing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              {syncing ? 'Syncing…' : 'Sync now'}
            </Button>
          </div>

          <div className="rounded-md border p-3 text-sm text-muted-foreground">
            <p>Last sync: {format(source.lastSyncAt) !== '—' ? format(source.lastSyncAt) : 'Never'}</p>
            <p>Last imported count: {source.lastImportedCount ?? '—'}</p>
            {syncResult && syncResult.length > 0 && (
              <p>
                Latest run: {syncResult[0].imported} imported, {syncResult[0].skipped} skipped (
                {syncResult[0].durationMs} ms)
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
