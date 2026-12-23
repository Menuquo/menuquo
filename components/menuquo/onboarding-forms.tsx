'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/menuquo/logo';
import { useAction } from '@/hooks/use-action';
import { slugify } from '@/lib/auth/roles';
import { createRestaurant } from '@/lib/actions/restaurant';
import { setupPartnerProfile } from '@/lib/actions/partner';
import { getBaseUrl } from '@/lib/utils';

/* ============================================================
   Restaurant onboarding
   ============================================================ */

export function OnboardingWizard({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const { run, pending } = useAction();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');

  function handleName(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('name', name);
    fd.set('slug', slug);
    fd.set('city', city);
    fd.set('phone', phone);
    fd.set('description', description);
    const result = await run(createRestaurant, fd, {
      refresh: false,
      successMessage: 'Your restaurant is ready. Welcome to MENQUO!',
      onSuccess: () => {
        router.push('/dashboard');
        router.refresh();
      },
    });
    if (!result.ok && /already have a restaurant/i.test(result.error || '')) {
      router.push('/dashboard');
    }
  }

  const baseHost = getBaseUrl().replace(/^https?:\/\//, '');

  return (
    <div className="grid min-h-[100dvh] bg-white lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left panel */}
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,hsl(22_55%_15%),hsl(22_65%_23%)_50%,hsl(25_75%_34%))] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/3 size-[420px] rounded-full bg-[radial-gradient(circle,hsl(32_90%_65%/0.35),transparent_65%)]"
        />
        <Logo className="relative text-white" />

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-100 ring-1 ring-white/15">
            <Sparkles className="size-3.5" />
            Step 1 of 1 · Takes under 2 minutes
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight">
            Let’s put your menu online, {userName.split(' ')[0] || 'chef'}.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-orange-50/80">
            Tell us your restaurant’s name and city. We’ll create your dashboard, your public
            menu page and a 14-day free trial — no card needed.
          </p>

          <ol className="mt-9 space-y-5">
            {[
              {
                icon: Store,
                title: 'Restaurant created',
                body: 'Your own private dashboard and public menu link.',
              },
              {
                icon: UtensilsCrossed,
                title: 'Add categories & dishes',
                body: 'Prices, photos, dietary labels and sold-out switches.',
              },
              {
                icon: QrCode,
                title: 'Download your QR code',
                body: 'Print it once; update the menu whenever you like.',
              },
            ].map((step, index) => (
              <li key={step.title} className="flex items-start gap-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10">
                  <step.icon className="size-4 text-orange-200" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {index + 1}. {step.title}
                  </p>
                  <p className="mt-0.5 text-sm text-orange-50/65">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="relative text-xs text-orange-100/50">
          You’re signed in as {userEmail}
        </p>
      </aside>

      {/* Form */}
      <main className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <span className="text-xs text-stone-500">{userEmail}</span>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Restaurant onboarding
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            Create your restaurant
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            You can change any of these details later from the dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="onboarding-name" className="mb-1.5 block">
                  Restaurant name
                </Label>
                <Input
                  id="onboarding-name"
                  value={name}
                  onChange={(event) => handleName(event.target.value)}
                  placeholder="e.g. Spice Garden"
                  required
                  minLength={2}
                  maxLength={150}
                  autoFocus
                  className="h-11 rounded-xl bg-white"
                />
              </div>
              <div>
                <Label htmlFor="onboarding-slug" className="mb-1.5 block">
                  Menu link
                </Label>
                <div className="flex h-11 items-center overflow-hidden rounded-xl border border-input bg-white shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                  <span className="hidden shrink-0 border-r border-warm-border bg-[hsl(30_40%_98%)] px-2.5 py-2 text-xs text-stone-500 sm:block">
                    {baseHost}/r/
                  </span>
                  <input
                    id="onboarding-slug"
                    value={slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setSlug(slugify(event.target.value));
                    }}
                    placeholder="spice-garden"
                    required
                    minLength={2}
                    maxLength={80}
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs text-stone-500">
                  Letters, numbers and dashes. Auto-filled from the name.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="onboarding-city" className="mb-1.5 block">
                  City
                </Label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                  <Input
                    id="onboarding-city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Bengaluru"
                    maxLength={100}
                    className="h-11 rounded-xl bg-white pl-9"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="onboarding-phone" className="mb-1.5 block">
                  Phone <span className="font-normal text-stone-400">(optional)</span>
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                  <Input
                    id="onboarding-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+91 80 1234 5678"
                    maxLength={30}
                    className="h-11 rounded-xl bg-white pl-9"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="onboarding-description" className="mb-1.5 block">
                A line about your restaurant{' '}
                <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Textarea
                id="onboarding-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="e.g. Authentic North Indian cuisine in a warm, inviting space."
                rows={3}
                maxLength={2000}
                className="rounded-xl bg-white"
              />
            </div>

            {/* Preview */}
            <div className="rounded-2xl border border-warm-border bg-[hsl(30_40%_98.5%)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                Your public link preview
              </p>
              <div className="mt-2 flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-primary-foreground">
                  {(name || 'M').slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {name || 'Your restaurant'}
                  </p>
                  <p className="truncate font-mono text-xs text-stone-500">
                    {baseHost}/r/{slug || 'your-restaurant'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-sage/25 bg-sage-soft p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-sage" />
                <p className="text-xs leading-relaxed text-[hsl(145_55%_24%)]">
                  <span className="font-semibold">14-day free trial included.</span> No card
                  details required. Online payments aren’t connected yet, so nothing will be
                  charged today.
                </p>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl text-base font-semibold shadow-[0_12px_28px_-12px_hsl(25_75%_42%_/_0.7)]"
              disabled={pending}
            >
              {pending ? (
                'Setting up your restaurant…'
              ) : (
                <>
                  Create my restaurant
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
            <p className="text-center text-xs text-stone-500">
              Signed in as {userEmail} ·{' '}
              <Link href="/" className="font-medium text-primary hover:underline">
                Back to site
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}

/* ============================================================
   Partner onboarding
   ============================================================ */

export function PartnerOnboardingForm({
  defaultCompanyName,
  userEmail,
}: {
  defaultCompanyName: string;
  userEmail: string;
}) {
  const router = useRouter();
  const { run, pending } = useAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(setupPartnerProfile, new FormData(event.currentTarget), {
      refresh: false,
      successMessage: 'Partner profile created. Welcome aboard!',
      onSuccess: () => {
        router.push('/partner');
        router.refresh();
      },
    });
  }

  return (
    <div className="grid min-h-[100dvh] bg-white lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,hsl(22_55%_15%),hsl(22_65%_23%)_50%,hsl(25_75%_34%))] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-[360px] rounded-full bg-[radial-gradient(circle,hsl(145_45%_50%/0.25),transparent_65%)]"
        />
        <Logo className="relative text-white" />
        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-100 ring-1 ring-white/15">
            <Building2 className="size-3.5" />
            MENQUO Partners
          </span>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight">
            Turn restaurant relationships into recurring revenue.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-orange-50/80">
            Set up your partner profile, then onboard restaurant clients, configure their menus
            and keep a monthly share on every active subscription.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-orange-50/90">
            {[
              'Set your own customer-facing price for every client',
              'Track clients, invites and monthly share in one dashboard',
              'Restaurant ownership always transfers to your client when they claim',
              'Payouts go live once our payment provider integration is complete',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Check className="size-3 text-orange-200" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-orange-100/50">Signed in as {userEmail}</p>
      </aside>

      <main className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Partner onboarding
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            Set up your partner business
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            This is how you’ll appear to clients and on MENQUO. You can add payout details later.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <section className="rounded-2xl border border-warm-border bg-white p-5">
              <div className="flex items-center gap-2.5">
                <Building2 className="size-4.5 text-primary" />
                <h3 className="font-display text-base font-bold text-stone-900">Business details</h3>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="partner-company" className="mb-1.5 block">
                    Business or your name
                  </Label>
                  <Input
                    id="partner-company"
                    name="companyName"
                    defaultValue={defaultCompanyName}
                    placeholder="e.g. Digital Dine Solutions"
                    required
                    minLength={2}
                    maxLength={150}
                    autoFocus
                  />
                </div>
                <div>
                  <Label htmlFor="partner-type" className="mb-1.5 block">
                    Business type
                  </Label>
                  <select
                    id="partner-type"
                    name="businessType"
                    defaultValue="agency"
                    className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <option value="agency">Agency</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="consultancy">Consultancy</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="partner-gst" className="mb-1.5 block">
                    GSTIN <span className="font-normal text-stone-400">(optional)</span>
                  </Label>
                  <Input
                    id="partner-gst"
                    name="gstNumber"
                    placeholder="29AAAAA0000A1Z5"
                    maxLength={30}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-warm-border bg-white p-5">
              <div className="flex items-center gap-2.5">
                <CreditCard className="size-4.5 text-primary" />
                <h3 className="font-display text-base font-bold text-stone-900">
                  Payout &amp; KYC details
                </h3>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-500">
                  Optional
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">
                Adding PAN and bank details submits your profile for KYC review. No payouts are
                processed until a payment provider is connected.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="partner-pan" className="mb-1.5 block">
                    PAN
                  </Label>
                  <Input
                    id="partner-pan"
                    name="panNumber"
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    className="uppercase"
                  />
                </div>
                <div>
                  <Label htmlFor="partner-bank-name" className="mb-1.5 block">
                    Bank name
                  </Label>
                  <Input
                    id="partner-bank-name"
                    name="bankName"
                    placeholder="HDFC Bank"
                    maxLength={100}
                  />
                </div>
                <div>
                  <Label htmlFor="partner-account-name" className="mb-1.5 block">
                    Account holder name
                  </Label>
                  <Input
                    id="partner-account-name"
                    name="bankAccountName"
                    placeholder="Business or personal name"
                    maxLength={150}
                  />
                </div>
                <div>
                  <Label htmlFor="partner-account-number" className="mb-1.5 block">
                    Account number
                  </Label>
                  <Input
                    id="partner-account-number"
                    name="bankAccountNumber"
                    placeholder="1234567890"
                    maxLength={50}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="partner-ifsc" className="mb-1.5 block">
                    IFSC code
                  </Label>
                  <Input
                    id="partner-ifsc"
                    name="bankIfscCode"
                    placeholder="HDFC0001234"
                    maxLength={11}
                    className="uppercase"
                  />
                </div>
              </div>
            </section>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl text-base font-semibold shadow-[0_12px_28px_-12px_hsl(25_75%_42%_/_0.7)]"
              disabled={pending}
            >
              {pending ? (
                'Creating your partner profile…'
              ) : (
                <>
                  <Upload className="size-4" />
                  Create partner profile
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
