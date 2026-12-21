import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import appConfigService from '@/services/appConfig';
import { errorMessage } from '@/services/api';

export default function AppConfig() {
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    appConfigService
      .get()
      .then(setConfig)
      .catch((error) => toast.error(errorMessage(error)));
  }, []);

  const onSave = async () => {
    setSaving(true);
    try {
      const updated = await appConfigService.update({
        minVersion: config.minVersion,
        maintenanceMode: config.maintenanceMode,
        maintenanceMessage: config.maintenanceMessage || null,
        privacyUrl: config.privacyUrl || null,
        termsUrl: config.termsUrl || null,
      });
      setConfig(updated);
      toast.success('App config saved');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (!config) return <Skeleton className="h-96 w-full max-w-2xl" />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">App Config</h1>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Global app settings</CardTitle>
          <CardDescription>
            Enforced on app startup through GET /api/v1/config.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-1">
            <Label>Minimum version</Label>
            <Input
              value={config.minVersion}
              onChange={(e) => setConfig({ ...config, minVersion: e.target.value })}
              placeholder="1.0.0"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Maintenance mode</Label>
            <Switch
              checked={config.maintenanceMode}
              onCheckedChange={(maintenanceMode) => setConfig({ ...config, maintenanceMode })}
            />
          </div>

          {config.maintenanceMode && (
            <div className="grid gap-1">
              <Label>Maintenance message</Label>
              <Textarea
                value={config.maintenanceMessage ?? ''}
                onChange={(e) => setConfig({ ...config, maintenanceMessage: e.target.value })}
              />
            </div>
          )}

          <div className="grid gap-1">
            <Label>Privacy policy URL</Label>
            <Input
              value={config.privacyUrl ?? ''}
              onChange={(e) => setConfig({ ...config, privacyUrl: e.target.value })}
              placeholder="https://example.com/privacy"
            />
          </div>

          <div className="grid gap-1">
            <Label>Terms of service URL</Label>
            <Input
              value={config.termsUrl ?? ''}
              onChange={(e) => setConfig({ ...config, termsUrl: e.target.value })}
              placeholder="https://example.com/terms"
            />
          </div>

          <Button onClick={onSave} disabled={saving} className="self-start">
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
