'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Loader2,
  QrCode,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/menuquo/logo';
import { signIn, signUp } from './actions';
import type { ActionState } from '@/lib/auth/middleware';
import { cn } from '@/lib/utils';

type Mode = 'signin' | 'signup';

const DEMO_ACCOUNTS = [
  { label: 'Owner', email: 'owner@demo.menquo.in' },
  { label: 'Partner', email: 'partner@demo.menquo.in' },
  { label: 'Admin', email: 'admin@menquo.in' },
];

export function Login({ mode = 'signin', showDemo = false }: { mode?: Mode; showDemo?: boolean }) {
  const searchParams = useSearchParams();
  const next = searchParams.get('next') || '';
  const inviteToken = searchParams.get('inviteToken') || '';
  const typeParam = searchParams.get('type');
  const presetEmail = searchParams.get('email') || '';

  const isInvite = Boolean(inviteToken);

  const [email, setEmail] = useState(presetEmail);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'restaurant' | 'partner'>(
    typeParam === 'partner' ? 'partner' : 'restaurant'
  );

  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    mode === 'signin' ? signIn : signUp,
    { error: '' }
  );

  const query = new URLSearchParams();
  if (next) query.set('next', next);
  if (inviteToken) {
    query.set('inviteToken', inviteToken);
    if (presetEmail) query.set('email', presetEmail);
  }
  if (accountType === 'partner' && !isInvite) query.set('type', 'partner');
  const qs = query.toString() ? `?${query.toString()}` : '';

  return (
    <div className="grid min-h-[100dvh] bg-white lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,hsl(22_55%_15%),hsl(22_65%_23%)_50%,hsl(25_75%_34%))] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/3 size-[420px] rounded-full bg-[radial-gradient(circle,hsl(32_90%_65%/0.35),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-[360px] rounded-full bg-[radial-gradient(circle,hsl(145_45%_50%/0.25),transparent_65%)]"
        />

        <Logo className="relative text-white" />

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-100 ring-1 ring-white/15">
            <Sparkles className="size-3.5" />
            MENQUO for restaurants &amp; partners
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight">
            {mode === 'signin'
              ? 'Welcome back. Your menu is waiting.'
              : 'Put your menu online in minutes.'}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-orange-50/80">
            One dashboard for your digital menu, QR codes and team. Trusted by
            restaurants and the partners who serve them.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-orange-50/90">
            {[
              { icon: QrCode, text: 'Printable QR codes that never need reprinting' },
              { icon: Zap, text: 'Live menu updates — prices, sold-out items, specials' },
              { icon: Store, text: 'Built for single restaurants and multi-client partners' },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10">
                  <item.icon className="size-4 text-orange-200" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
          <p className="text-sm font-medium text-orange-50/90">
            “One QR code on every table, and I can change the menu from my phone.”
          </p>
          <p className="mt-2 text-xs text-orange-100/60">
            The MENQUO promise — simple, fast, always up to date.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="text-sm font-medium text-stone-500 hover:text-stone-800">
              Back to site
            </Link>
          </div>

          {isInvite && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-sage/25 bg-sage-soft p-4 text-sm text-[hsl(145_55%_22%)]">
              <Building2 className="mt-0.5 size-4.5 shrink-0" />
              <p>
                You&apos;ve been invited to join a restaurant on MENQUO. Create your
                account{searchParams.get('email') ? ' with the invited email' : ''} to
                accept.
              </p>
            </div>
          )}

          <h2 className="font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {mode === 'signin'
              ? 'Sign in to MENQUO'
              : isInvite
                ? 'Create your account'
                : 'Create your MENQUO account'}
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            {mode === 'signin' ? (
              <>
                New to MENQUO?{' '}
                <Link href={`/sign-up${qs}`} className="font-semibold text-primary hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link href={`/sign-in${qs}`} className="font-semibold text-primary hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>

          <form action={formAction} className="mt-8 space-y-5">
            <input type="hidden" name="next" value={next} />
            {mode === 'signup' && (
              <>
                <input type="hidden" name="inviteToken" value={inviteToken} />
                <input type="hidden" name="accountType" value={accountType} />
              </>
            )}

            {mode === 'signup' && !isInvite && (
              <div>
                <Label className="mb-2 block text-sm font-medium text-stone-700">
                  I&apos;m signing up as
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAccountType('restaurant')}
                    className={cn(
                      'rounded-2xl border p-3.5 text-left transition-all',
                      accountType === 'restaurant'
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'border-warm-border bg-white hover:border-stone-300'
                    )}
                    aria-pressed={accountType === 'restaurant'}
                  >
                    <Store className={cn('size-5', accountType === 'restaurant' ? 'text-primary' : 'text-stone-400')} />
                    <p className="mt-2 text-sm font-semibold text-stone-900">Restaurant</p>
                    <p className="mt-0.5 text-xs leading-snug text-stone-500">
                      Manage my own menu &amp; QR codes
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('partner')}
                    className={cn(
                      'rounded-2xl border p-3.5 text-left transition-all',
                      accountType === 'partner'
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'border-warm-border bg-white hover:border-stone-300'
                    )}
                    aria-pressed={accountType === 'partner'}
                  >
                    <Building2 className={cn('size-5', accountType === 'partner' ? 'text-primary' : 'text-stone-400')} />
                    <p className="mt-2 text-sm font-semibold text-stone-900">Partner</p>
                    <p className="mt-0.5 text-xs leading-snug text-stone-500">
                      Onboard restaurants &amp; earn recurring revenue
                    </p>
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <Label htmlFor="name" className="mb-2 block text-sm font-medium text-stone-700">
                  Full name
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  className="h-11 rounded-xl border-warm-border bg-white"
                />
              </div>
            )}

            <div>
              <Label htmlFor="email" className="mb-2 block text-sm font-medium text-stone-700">
                Email address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@restaurant.in"
                autoComplete="email"
                required
                maxLength={255}
                readOnly={isInvite && Boolean(presetEmail)}
                className={cn(
                  'h-11 rounded-xl border-warm-border bg-white',
                  isInvite && presetEmail && 'bg-stone-50 text-stone-600'
                )}
              />
              {isInvite && presetEmail && (
                <p className="mt-1.5 text-xs text-stone-500">
                  This invitation is tied to {presetEmail}.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="password" className="mb-2 block text-sm font-medium text-stone-700">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required
                minLength={8}
                maxLength={100}
                className="h-11 rounded-xl border-warm-border bg-white"
              />
              {mode === 'signup' && (
                <p className="mt-1.5 text-xs text-stone-500">Use 8 characters or more.</p>
              )}
            </div>

            {state?.error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{state.error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={pending}
              className="h-11 w-full rounded-xl text-sm font-semibold shadow-[0_10px_25px_-12px_hsl(25_75%_42%_/_0.7)]"
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {mode === 'signin' ? 'Signing in…' : 'Creating account…'}
                </>
              ) : (
                <>
                  {mode === 'signin'
                    ? 'Sign in'
                    : isInvite
                      ? 'Create account & accept invite'
                      : accountType === 'partner'
                        ? 'Create partner account'
                        : 'Create restaurant account'}
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          {showDemo && mode === 'signin' && (
            <div className="mt-8 rounded-2xl border border-dashed border-warm-border bg-[hsl(30_40%_98%)] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
                Demo accounts (local only)
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Password for all: <code className="rounded bg-stone-200/70 px-1 py-0.5 font-mono text-[11px]">demo123456</code>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword('demo123456');
                    }}
                    className="rounded-full border border-warm-border bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {demo.label} · {demo.email}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'signup' && !isInvite && (
            <p className="mt-6 text-center text-xs leading-relaxed text-stone-500">
              By continuing you agree to MENQUO&apos;s fair-use and acceptable-use
              policies. Your free trial starts immediately — no card needed.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
