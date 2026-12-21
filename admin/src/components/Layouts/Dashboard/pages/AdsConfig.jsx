import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchAdsConfigs, updateAdsConfig } from '@/Redux/Slices/AdsConfigSlice';

const emptyForm = {
  adsEnabled: true,
  appId: '',
  bannerId: '',
  interstitialId: '',
  rewardedId: '',
  nativeId: '',
  appOpenId: '',
  interstitialIntervalSec: 300,
};

function AdsForm({ platform, config, saving, onSave }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (config) {
      setForm({
        adsEnabled: config.adsEnabled,
        appId: config.appId === 'not-set' ? '' : config.appId,
        bannerId: config.bannerId ?? '',
        interstitialId: config.interstitialId ?? '',
        rewardedId: config.rewardedId ?? '',
        nativeId: config.nativeId ?? '',
        appOpenId: config.appOpenId ?? '',
        interstitialIntervalSec: config.interstitialIntervalSec,
      });
    }
  }, [config]);

  const submit = () => {
    if (!form.appId.trim()) {
      toast.error('App ID is required');
      return;
    }
    if (form.interstitialIntervalSec < 30) {
      toast.error('Interstitial interval must be at least 30 seconds');
      return;
    }
    onSave({
      platform,
      adsEnabled: form.adsEnabled,
      appId: form.appId.trim(),
      bannerId: form.bannerId.trim() || null,
      interstitialId: form.interstitialId.trim() || null,
      rewardedId: form.rewardedId.trim() || null,
      nativeId: form.nativeId.trim() || null,
      appOpenId: form.appOpenId.trim() || null,
      interstitialIntervalSec: Number(form.interstitialIntervalSec),
    });
  };

  const field = (key, label) => (
    <div className="grid gap-1" key={key}>
      <Label>{label}</Label>
      <Input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{platform === 'ANDROID' ? 'Android (AdMob)' : 'iOS (AdMob)'}</CardTitle>
        <CardDescription>
          Ad unit IDs are delivered to the app through GET /api/v1/config.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Label>Ads enabled</Label>
          <Switch
            checked={form.adsEnabled}
            onCheckedChange={(adsEnabled) => setForm({ ...form, adsEnabled })}
          />
        </div>
        {field('appId', 'App ID (ca-app-pub-…)')}
        {field('bannerId', 'Banner ad unit ID')}
        {field('interstitialId', 'Interstitial ad unit ID')}
        {field('rewardedId', 'Rewarded ad unit ID')}
        {field('nativeId', 'Native ad unit ID')}
        {field('appOpenId', 'App open ad unit ID')}
        <div className="grid gap-1">
          <Label>Interstitial interval (seconds)</Label>
          <Input
            type="number"
            min={30}
            value={form.interstitialIntervalSec}
            onChange={(e) => setForm({ ...form, interstitialIntervalSec: e.target.value })}
          />
        </div>
        <Button onClick={submit} disabled={saving} className="self-start">
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function AdsConfig() {
  const dispatch = useDispatch();
  const { android, ios, status, saving } = useSelector((state) => state.adsConfig);

  useEffect(() => {
    dispatch(fetchAdsConfigs());
  }, [dispatch]);

  const onSave = async (data) => {
    const action = await dispatch(updateAdsConfig(data));
    if (action.meta.requestStatus === 'fulfilled') toast.success('Ads config saved');
    else toast.error(action.payload);
  };

  if (status === 'loading' && !android && !ios) {
    return <Skeleton className="h-96 w-full max-w-2xl" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Ads Config</h1>
      <Tabs defaultValue="ANDROID" className="max-w-2xl">
        <TabsList>
          <TabsTrigger value="ANDROID">Android</TabsTrigger>
          <TabsTrigger value="IOS">iOS</TabsTrigger>
        </TabsList>
        <TabsContent value="ANDROID">
          <AdsForm platform="ANDROID" config={android} saving={saving} onSave={onSave} />
        </TabsContent>
        <TabsContent value="IOS">
          <AdsForm platform="IOS" config={ios} saving={saving} onSave={onSave} />
        </TabsContent>
      </Tabs>
      <p className="max-w-2xl text-sm text-muted-foreground">
        Use Google test ad IDs while developing. Real IDs must be set here before release. Ads are
        never shown to PREMIUM users or when ads are disabled.
      </p>
    </div>
  );
}
