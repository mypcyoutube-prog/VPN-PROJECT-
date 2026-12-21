import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Settings,
  Server,
  ShieldCheck,
  UserCog,
  Users,
  WalletCards,
} from 'lucide-react';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Separator } from '@/components/ui/separator';

const mainItems = [
  { title: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { title: 'Servers', to: '/servers', icon: Server },
  { title: 'Free Sources', to: '/sources', icon: ShieldCheck },
  { title: 'Ads Config', to: '/ads-config', icon: WalletCards },
  { title: 'App Config', to: '/app-config', icon: UserCog },
  { title: 'Users', to: '/users', icon: Users },
  { title: 'Plans', to: '/plans', icon: CreditCard },
  { title: 'Analytics', to: '/analytics', icon: BarChart3 },
];

const bottomItems = [
  { title: 'Settings', to: '/settings', icon: Settings },
];

export default function AppSidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col gap-2 py-4">
      <div className="flex items-center gap-2 px-4 pb-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <span className="text-lg font-bold">VPN Admin</span>
      </div>
      <Separator />
      <NavMain items={mainItems} onNavigate={onNavigate} />
      <div className="mt-auto">
        <Separator className="mb-2" />
        <NavMain items={bottomItems} onNavigate={onNavigate} />
        <NavUser />
      </div>
    </div>
  );
}
