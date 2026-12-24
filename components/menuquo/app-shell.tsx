'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useTransition, type ReactNode } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Building2,
  ChevronDown,
  CreditCard,
  ExternalLink,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu as MenuIcon,
  PlusCircle,
  QrCode,
  Settings,
  ShieldCheck,
  Store,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from './logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { cn, initials, titleCase } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { signOut } from '@/app/(login)/actions';
import { setActiveRestaurant } from '@/lib/actions/restaurant';

export type ShellWorkspace = 'restaurant' | 'partner' | 'admin';

export type ShellRestaurant = {
  id: number;
  name: string;
  slug: string;
  access: string;
  accessLabel: string;
};

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  exclude?: string[];
  badge?: string;
};

function navItemsFor(workspace: ShellWorkspace): NavItem[] {
  if (workspace === 'restaurant') {
    return [
      { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/dashboard/menu', label: 'Menu', icon: UtensilsCrossed },
      { href: '/dashboard/qr', label: 'QR codes', icon: QrCode },
      { href: '/dashboard/profile', label: 'Restaurant profile', icon: Store },
      { href: '/dashboard/team', label: 'Team & access', icon: Users },
      { href: '/dashboard/billing', label: 'Plan & billing', icon: CreditCard },
      { href: '/dashboard/activity', label: 'Activity', icon: Activity },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ];
  }
  if (workspace === 'partner') {
    return [
      { href: '/partner', label: 'Overview', icon: LayoutDashboard, exact: true },
      {
        href: '/partner/clients',
        label: 'Clients',
        icon: Store,
        exclude: ['/partner/clients/new'],
      },
      {
        href: '/partner/clients/new',
        label: 'Add a client',
        icon: PlusCircle,
        exact: true,
      },
      { href: '/partner/earnings', label: 'Earnings', icon: IndianRupee },
      { href: '/partner/profile', label: 'Business & KYC', icon: Building2 },
    ];
  }
  return [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
    { href: '/admin/partners', label: 'Partners', icon: Building2 },
    { href: '/admin/invitations', label: 'Invitations', icon: Mail },
  ];
}

function isNavActive(pathname: string, item: NavItem) {
  if (item.exclude?.includes(pathname)) return false;
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({
  workspace,
  user,
  title,
  subtitle,
  restaurants = [],
  activeRestaurantId,
  publicSlug,
  showPartnerLink = false,
  children,
}: {
  workspace: ShellWorkspace;
  user: { name: string | null; email: string };
  title: string;
  subtitle?: string;
  restaurants?: ShellRestaurant[];
  activeRestaurantId?: number | null;
  publicSlug?: string | null;
  showPartnerLink?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [switching, startSwitching] = useTransition();

  const nav = navItemsFor(workspace);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.push('/');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  function switchWorkspace(id: number) {
    startSwitching(async () => {
      const result = await setActiveRestaurant(id);
      if (!result.ok) {
        toast({
          variant: 'destructive',
          title: 'Could not switch workspace',
          description: result.error,
        });
        return;
      }
      setMobileOpen(false);
      router.push('/dashboard');
      router.refresh();
    });
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>

      <div className="px-4 pb-4">
        <div className="rounded-xl border border-warm-border bg-white p-3 shadow-[0_1px_2px_rgb(43_26_18_/_0.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {workspace === 'restaurant' ? (
                <Store className="size-4.5" />
              ) : workspace === 'partner' ? (
                <Building2 className="size-4.5" />
              ) : (
                <ShieldCheck className="size-4.5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-stone-900">{title}</p>
              {subtitle && (
                <p className="truncate text-xs text-stone-500">{subtitle}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active = isNavActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              )}
            >
              <item.icon
                className={cn(
                  'size-4.5 shrink-0',
                  active ? 'text-primary' : 'text-stone-400 group-hover:text-stone-600'
                )}
              />
              <span className="truncate">{item.label}</span>
              {active && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}

        {workspace === 'restaurant' && restaurants.length > 0 && (
          <div className="pt-4">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
              {restaurants.length > 1 ? 'Switch restaurant' : 'Your restaurants'}
            </p>
            {restaurants.map((r) => (
              <button
                key={r.id}
                type="button"
                disabled={switching || r.id === activeRestaurantId}
                onClick={() => {
                  if (r.id === activeRestaurantId) return;
                  switchWorkspace(r.id);
                }}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors',
                  r.id === activeRestaurantId
                    ? 'bg-stone-100 font-semibold text-stone-900'
                    : 'text-stone-500 hover:bg-stone-100 hover:text-stone-900'
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-sand text-[10px] font-bold text-stone-700">
                  {initials(r.name, 1)}
                </span>
                <span className="min-w-0 flex-1 truncate">{r.name}</span>
                {r.id === activeRestaurantId ? (
                  <span className="text-[10px] uppercase tracking-wide text-stone-400">Here</span>
                ) : (
                  <ArrowLeftRight className="size-3 text-stone-400" />
                )}
              </button>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-warm-border p-3">
        {showPartnerLink && (
          <Link
            href="/partner"
            prefetch
            onClick={() => setMobileOpen(false)}
            className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
          >
            <Building2 className="size-4 text-stone-400" />
            Partner dashboard
          </Link>
        )}
        <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials(user.name || user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-stone-800">
              {user.name || 'Account'}
            </p>
            <p className="truncate text-[11px] text-stone-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex size-8 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-800"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[hsl(30_30%_97.5%)] text-stone-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-warm-border bg-white/70 backdrop-blur print:hidden lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[284px] border-warm-border bg-[hsl(30_35%_98.5%)] p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {sidebar}
        </SheetContent>
      </Sheet>

      <div className="lg:pl-[264px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-warm-border bg-[hsl(30_30%_97.5%)]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 print:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex size-9 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-200/60 lg:hidden"
            aria-label="Open navigation"
          >
            <MenuIcon className="size-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-stone-900">{title}</p>
            {subtitle && <p className="truncate text-xs text-stone-500">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2">
            {workspace === 'restaurant' && publicSlug && (
              <Button asChild variant="outline" size="sm" className="hidden rounded-full bg-white sm:inline-flex">
                <Link href={`/r/${publicSlug}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-3.5" />
                  View menu
                </Link>
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-warm-border bg-white py-1 pl-1 pr-2.5 text-sm shadow-[0_1px_2px_rgb(43_26_18_/_0.04)] transition-colors hover:bg-stone-50"
                >
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                      {initials(user.name || user.email)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[120px] truncate text-xs font-semibold text-stone-700 sm:inline">
                    {user.name || user.email}
                  </span>
                  <ChevronDown className="size-3.5 text-stone-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="space-y-0.5">
                  <p className="text-sm font-semibold">{user.name || 'Account'}</p>
                  <p className="truncate text-xs font-normal text-stone-500">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {workspace === 'restaurant' && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings" className="cursor-pointer">
                      <Settings className="mr-2 size-4" />
                      Account settings
                    </Link>
                  </DropdownMenuItem>
                )}
                {workspace === 'partner' && (
                  <DropdownMenuItem asChild>
                    <Link href="/partner/profile" className="cursor-pointer">
                      <Building2 className="mr-2 size-4" />
                      Business & KYC
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600"
                  disabled={signingOut}
                  onSelect={(event) => {
                    event.preventDefault();
                    if (!signingOut) void handleSignOut();
                  }}
                >
                  <LogOut className="mr-2 size-4" />
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:max-w-none print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
