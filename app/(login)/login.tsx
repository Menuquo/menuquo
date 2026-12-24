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

/** Paper-scrap stand-in for the Collage template's scrap shapes. */
function Scrap({ tint, className = '' }: { tint: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute z-[-10] select-none rounded-[2.5rem] shadow-tk-xs ring-1 ring-foreground/5',
        tint,
        className
      )}
    />
  );
}

const FEATURES = [
  { icon: QrCode, tint: 'text-tk-mint-edge', text: 'Printable QR codes that never need reprinting' },
  { icon: Zap, tint: 'text-tk-butter-edge', text: 'Live menu updates — prices, sold-out items, specials' },
  { icon: Store, tint: 'text-tk-lilac-edge', text: 'Built for single restaurants and multi-client partners' },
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

  const inputClass =
    'h-11 w-full rounded-tk-xl border border-border bg-card px-4 text-[0.9375rem] text-foreground shadow-tk-xs outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-foreground/20';
  const labelClass = 'mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground';

  return (
    <div className="grid min-h-[100dvh] bg-background p-4 lg:grid-cols-[1.05fr_1fr] lg:gap-5 lg:p-5">
      {/* ------------------------------------------------ Brand panel (Collage sky panel) */}
      <aside className="relative isolate hidden overflow-hidden rounded-tk-panel bg-tk-sky p-10 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Scrap tint="bg-tk-lilac-tint" className="top-[-4.5rem] right-[-4.5rem] w-48 rotate-[9deg]" />
        <Scrap tint="bg-tk-butter-tint" className="bottom-[-4rem] right-[12%] hidden w-64 -rotate-[7deg] xl:block" />
        <Scrap tint="bg-card/70" className="bottom-[-5.5rem] left-[-4rem] w-72 -rotate-[5deg]" />
        <Scrap tint="bg-tk-mint-tint" className="top-[38%] left-[-5rem] hidden w-44 rotate-[6deg] xl:block" />
        <span aria-hidden="true" className="tk-grain" />

        <Logo />

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-card/70 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-foreground shadow-tk-xs">
            <Sparkles className="size-3.5" aria-hidden="true" />
            MENQUO for restaurants &amp; partners
          </span>
          <h1 className="mt-6 font-heading text-[2.75rem] leading-[1.04] tracking-[-0.015em] text-foreground xl:text-[3rem]">
            {mode === 'signin' ? (
              <>
                Welcome back.
                <em className="block">Your menu is waiting.</em>
              </>
            ) : (
              <>
                Put your menu online
                <em className="block">in minutes.</em>
              </>
            )}
          </h1>
          <p className="mt-4 text-[0.96875rem] leading-relaxed text-foreground/70">
            One dashboard for your digital menu, QR codes and team. Trusted by
            restaurants and the partners who serve them.
          </p>

          <ul className="mt-8 space-y-3">
            {FEATURES.map((item) => (
              <li
                key={item.text}
                className="flex items-center gap-3 rounded-tk-2xl bg-card p-3.5 shadow-tk-xs"
              >
                <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary', item.tint)}>
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-sm leading-snug text-foreground/85">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative -rotate-[0.7deg] rounded-tk-2xl bg-card p-5 shadow-tk-sm">
          <span
            aria-hidden="true"
            className="absolute top-[-0.5rem] left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 bg-tk-butter"
          />
          <blockquote className="font-heading text-lg leading-snug italic text-foreground">
            &ldquo;One QR code on every table, and I can change the menu from my
            phone.&rdquo;
          </blockquote>
          <figcaption className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            The MENQUO promise — simple, fast, always up to date
          </figcaption>
        </figure>
      </aside>

      {/* ------------------------------------------------ Form panel (white card) */}
      <main className="relative isolate flex flex-col justify-center overflow-hidden rounded-tk-panel bg-card px-5 py-10 shadow-tk-sm sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Back to site
            </Link>
          </div>

          {isInvite && (
            <div className="mb-6 flex items-start gap-3 rounded-tk-2xl border border-tk-mint-edge/50 bg-tk-mint-tint p-4 text-sm leading-relaxed text-foreground/80">
              <Building2 className="mt-0.5 size-4 shrink-0 text-tk-mint-edge" aria-hidden="true" />
              <p>
                You&apos;ve been invited to join a restaurant on MENQUO. Create your
                account{searchParams.get('email') ? ' with the invited email' : ''} to
                accept.
              </p>
            </div>
          )}

          <h2 className="font-heading text-[2.375rem] leading-[1.02] tracking-[-0.015em] text-foreground">
            {mode === 'signin' ? (
              <>
                Sign in to <em>MENQUO.</em>
              </>
            ) : isInvite ? (
              <>
                Create your <em>account.</em>
              </>
            ) : (
              <>
                Create your MENQUO <em>account.</em>
              </>
            )}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {mode === 'signin' ? (
              <>
                New to MENQUO?{' '}
                <Link
                  href={`/sign-up${qs}`}
                  className="font-medium text-foreground underline underline-offset-[3px]"
                >
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link
                  href={`/sign-in${qs}`}
                  className="font-medium text-foreground underline underline-offset-[3px]"
                >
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
                <Label className={labelClass}>I&apos;m signing up as</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('restaurant')}
                    aria-pressed={accountType === 'restaurant'}
                    className={cn(
                      'rounded-tk-2xl border p-4 text-left transition-all',
                      accountType === 'restaurant'
                        ? 'border-foreground/25 bg-tk-butter-tint shadow-tk-xs'
                        : 'border-border bg-background hover:border-input'
                    )}
                  >
                    <Store
                      aria-hidden="true"
                      className={cn('size-5', accountType === 'restaurant' ? 'text-foreground' : 'text-muted-foreground')}
                    />
                    <p className="mt-2 text-sm font-semibold text-foreground">Restaurant</p>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      Manage my own menu &amp; QR codes
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('partner')}
                    aria-pressed={accountType === 'partner'}
                    className={cn(
                      'rounded-tk-2xl border p-4 text-left transition-all',
                      accountType === 'partner'
                        ? 'border-foreground/25 bg-tk-butter-tint shadow-tk-xs'
                        : 'border-border bg-background hover:border-input'
                    )}
                  >
                    <Building2
                      aria-hidden="true"
                      className={cn('size-5', accountType === 'partner' ? 'text-foreground' : 'text-muted-foreground')}
                    />
                    <p className="mt-2 text-sm font-semibold text-foreground">Partner</p>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      Onboard restaurants &amp; earn recurring revenue
                    </p>
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <Label htmlFor="name" className={labelClass}>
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
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <Label htmlFor="email" className={labelClass}>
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
                className={cn(inputClass, isInvite && presetEmail && 'bg-muted text-muted-foreground')}
              />
              {isInvite && presetEmail && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  This invitation is tied to {presetEmail}.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="password" className={labelClass}>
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
                className={inputClass}
              />
              {mode === 'signup' && (
                <p className="mt-1.5 text-xs text-muted-foreground">Use 8 characters or more.</p>
              )}
            </div>

            {state?.error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-tk-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{state.error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={pending}
              className="h-12 w-full rounded-full text-[0.9375rem] font-medium shadow-tk-sm"
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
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
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>

          {showDemo && mode === 'signin' && (
            <div className="mt-8 rounded-tk-3xl border border-dashed border-input/60 bg-background p-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                Demo accounts · local only
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Password for all:
                <code className="ml-1 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                  demo123456
                </code>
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
                    className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-tk-xs transition-colors hover:text-foreground"
                  >
                    {demo.label} · {demo.email}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'signup' && !isInvite && (
            <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
              By continuing you agree to MENQUO&apos;s fair-use and acceptable-use
              policies. Your free trial starts immediately — no card needed.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
