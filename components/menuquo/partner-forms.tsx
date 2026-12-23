'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  ExternalLink,
  IndianRupee,
  KeyRound,
  Link2,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { CopyButton } from '@/components/menuquo/copy-button';
import { useAction } from '@/hooks/use-action';
import { useToast } from '@/hooks/use-toast';
import { slugify } from '@/lib/auth/roles';
import {
  createClientRestaurant,
  resendClientInvite,
  updateClientTerms,
  updatePartnerProfile,
} from '@/lib/actions/partner';
import { setActiveRestaurant } from '@/lib/actions/restaurant';
import { formatINR } from '@/lib/utils';

export type PlanOption = {
  id: number;
  key: string;
  name: string;
  price: string;
  interval: string;
};

/* ------------------------------------------------------------------ */

export function OpenWorkspaceButton({
  restaurantId,
  label = 'Open restaurant workspace',
  size = 'sm',
  variant = 'default',
  className,
}: {
  restaurantId: number;
  label?: string;
  size?: 'default' | 'sm' | 'lg' | 'icon';
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  className?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  async function open() {
    setBusy(true);
    try {
      const result = await setActiveRestaurant(restaurantId);
      if (!result.ok) {
        toast({
          variant: 'destructive',
          title: 'Could not open workspace',
          description: result.error,
        });
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      className={className ?? 'rounded-full'}
      onClick={open}
      disabled={busy}
    >
      {busy ? 'Opening…' : label}
      <ArrowRight className="size-3.5" />
    </Button>
  );
}

/* ------------------------------------------------------------------ */

export function PartnerProfileForm({
  initial,
}: {
  initial: {
    companyName: string;
    businessType: string;
    gstNumber: string;
    panNumber: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankIfscCode: string;
    bankName: string;
  };
}) {
  const { run, pending } = useAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(updatePartnerProfile, new FormData(event.currentTarget), {
      successMessage: 'Partner profile saved.',
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <Building2 className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Business details</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="profile-company" className="mb-1.5 block">
              Business or your name
            </Label>
            <Input
              id="profile-company"
              name="companyName"
              defaultValue={initial.companyName}
              required
              minLength={2}
              maxLength={150}
              placeholder="e.g. Digital Dine Solutions"
            />
          </div>
          <div>
            <Label htmlFor="profile-type" className="mb-1.5 block">
              Business type
            </Label>
            <select
              id="profile-type"
              name="businessType"
              defaultValue={initial.businessType || 'agency'}
              className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="agency">Agency</option>
              <option value="freelancer">Freelancer</option>
              <option value="consultancy">Consultancy</option>
            </select>
          </div>
          <div>
            <Label htmlFor="profile-gst" className="mb-1.5 block">
              GSTIN <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Input
              id="profile-gst"
              name="gstNumber"
              defaultValue={initial.gstNumber}
              placeholder="29AAAAA0000A1Z5"
              maxLength={30}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <CreditCard className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Payout &amp; KYC details</h2>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          Adding PAN and bank details submits your profile for review. No payouts are processed
          until a payment provider is connected.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="profile-pan" className="mb-1.5 block">
              PAN
            </Label>
            <Input
              id="profile-pan"
              name="panNumber"
              defaultValue={initial.panNumber}
              placeholder="ABCDE1234F"
              maxLength={10}
              className="uppercase"
            />
          </div>
          <div>
            <Label htmlFor="profile-bank-name" className="mb-1.5 block">
              Bank name
            </Label>
            <Input
              id="profile-bank-name"
              name="bankName"
              defaultValue={initial.bankName}
              placeholder="HDFC Bank"
              maxLength={100}
            />
          </div>
          <div>
            <Label htmlFor="profile-account-name" className="mb-1.5 block">
              Account holder name
            </Label>
            <Input
              id="profile-account-name"
              name="bankAccountName"
              defaultValue={initial.bankAccountName}
              placeholder="Business or personal name"
              maxLength={150}
            />
          </div>
          <div>
            <Label htmlFor="profile-account-number" className="mb-1.5 block">
              Account number
            </Label>
            <Input
              id="profile-account-number"
              name="bankAccountNumber"
              defaultValue={initial.bankAccountNumber}
              placeholder="1234567890"
              maxLength={50}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="profile-ifsc" className="mb-1.5 block">
              IFSC code
            </Label>
            <Input
              id="profile-ifsc"
              name="bankIfscCode"
              defaultValue={initial.bankIfscCode}
              placeholder="HDFC0001234"
              maxLength={11}
              className="uppercase"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone-500">
          KYC changes are reviewed by the MENQUO team before verification.
        </p>
        <Button type="submit" size="lg" className="rounded-full px-6" disabled={pending}>
          <Save className="size-4" />
          {pending ? 'Saving…' : 'Save partner profile'}
        </Button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function NewClientResult({
  result,
}: {
  result: { restaurantId: number; relationshipId: number | null; inviteUrl: string };
}) {
  return (
    <div className="rounded-2xl border border-sage/30 bg-sage-soft p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-sage ring-1 ring-sage/20">
          <Check className="size-4.5" />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold text-stone-900">
            Client restaurant created
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[hsl(145_55%_24%)]">
            It&apos;s set up on a free trial with you attributed as the partner. Share this private
            claim link with the restaurant owner — when they accept, ownership transfers to them.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-warm-border bg-white p-3">
        <p className="break-all font-mono text-xs leading-relaxed text-stone-700">
          {result.inviteUrl}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <CopyButton value={result.inviteUrl} label="Copy owner claim link" variant="default" className="bg-primary px-4" />
        <a
          href={result.inviteUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-warm-border bg-white px-4 text-sm font-medium text-stone-700 hover:border-primary/30 hover:text-primary"
        >
          Preview claim page
          <ExternalLink className="size-3.5" />
        </a>
        <Link
          href={
            result.relationshipId
              ? `/partner/clients/${result.relationshipId}`
              : '/partner/clients'
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Open client details
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function NewClientForm({ plans }: { plans: PlanOption[] }) {
  const router = useRouter();
  const { run, pending } = useAction();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [planId, setPlanId] = useState(String(plans[0]?.id ?? ''));
  const [customerPrice, setCustomerPrice] = useState('599');
  const [partnerShare, setPartnerShare] = useState('500');
  const [retains, setRetains] = useState(false);
  const [result, setResult] = useState<{
    restaurantId: number;
    relationshipId: number | null;
    inviteUrl: string;
  } | null>(null);

  const shareNum = Number(partnerShare) || 0;
  const priceNum = Number(customerPrice) || 0;
  const fee = Math.max(0, Math.round((priceNum - shareNum) * 100) / 100);
  const shareTooHigh = shareNum > priceNum;

  const selectedPlan = plans.find((p) => String(p.id) === planId);

  function handleName(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    fd.set('planId', planId);
    fd.set('retainsAccess', retains ? 'true' : 'false');
    const outcome = await run(createClientRestaurant, fd, {
      refresh: false,
      successMessage: null,
    });
    if (outcome.ok) {
      const data = outcome.data as
        | { restaurantId: number; relationshipId: number | null; inviteUrl: string }
        | undefined;
      if (data?.inviteUrl) setResult(data);
      router.refresh();
    }
  }

  if (result) {
    return (
      <div className="space-y-4">
        <NewClientResult result={result} />
        <Button
          type="button"
          variant="outline"
          className="rounded-full bg-white"
          onClick={() => {
            setResult(null);
            setName('');
            setSlug('');
            setSlugTouched(false);
            setRetains(false);
          }}
        >
          Add another client
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <Store className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Restaurant details</h2>
        </div>
        <p className="mt-1 text-sm text-stone-500">
          The public menu starts as a draft until the owner claims it. You can edit the menu with
          them right away.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="client-name" className="mb-1.5 block">
              Restaurant name
            </Label>
            <Input
              id="client-name"
              name="name"
              value={name}
              onChange={(event) => handleName(event.target.value)}
              placeholder="e.g. Coastal Curry House"
              required
              minLength={2}
              maxLength={150}
              autoFocus
            />
          </div>
          <div>
            <Label htmlFor="client-slug" className="mb-1.5 block">
              Menu link
            </Label>
            <div className="flex h-9 items-center overflow-hidden rounded-md border border-input bg-white shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
              <span className="hidden shrink-0 border-r border-warm-border bg-[hsl(30_40%_98%)] px-2.5 py-2 text-xs text-stone-500 sm:block">
                /r/
              </span>
              <input
                id="client-slug"
                name="slug"
                value={slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(slugify(event.target.value));
                }}
                placeholder="coastal-curry-house"
                maxLength={80}
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-stone-500">
              Leave as suggested. Letters, numbers and dashes only.
            </p>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="client-description" className="mb-1.5 block">
              Short description <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Textarea
              id="client-description"
              name="description"
              placeholder="Cuisine, style, a line guests will see at the top of the menu."
              rows={2}
              maxLength={2000}
            />
          </div>

          <div>
            <Label htmlFor="client-city" className="mb-1.5 block">
              City <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Input id="client-city" name="city" placeholder="Bengaluru" maxLength={100} />
          </div>
          <div>
            <Label htmlFor="client-phone" className="mb-1.5 block">
              Phone <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Input id="client-phone" name="phone" type="tel" placeholder="+91 80 1234 5678" maxLength={30} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="client-address" className="mb-1.5 block">
              Street address <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Input
              id="client-address"
              name="address"
              placeholder="Shop / building, street, area"
              maxLength={500}
            />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="client-owner-email" className="mb-1.5 block">
              Restaurant owner&apos;s email
            </Label>
            <Input
              id="client-owner-email"
              name="ownerEmail"
              type="email"
              placeholder="owner@restaurant.in"
              required
              maxLength={255}
            />
            <p className="mt-1.5 text-xs text-stone-500">
              We&apos;ll create a private claim link for this email. MENQUO doesn&apos;t send emails
              yet, so you&apos;ll share the link yourself.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <IndianRupee className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">
            Commercial terms
          </h2>
        </div>
        <p className="mt-1 text-sm text-stone-500">
          Set what the restaurant pays and what you keep each month. Prices are in INR. No money is
          collected until online payments go live.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="client-plan" className="mb-1.5 block">
              Plan
            </Label>
            <select
              id="client-plan"
              value={planId}
              onChange={(event) => setPlanId(event.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} — {formatINR(plan.price)}/{plan.interval}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-stone-500">
              {selectedPlan ? `${selectedPlan.name} features included` : 'Choose a plan'}
            </p>
          </div>
          <div>
            <Label htmlFor="client-price" className="mb-1.5 block">
              Your customer price (₹/month)
            </Label>
            <Input
              id="client-price"
              name="customerFacingPrice"
              type="number"
              inputMode="decimal"
              min="1"
              max="1000000"
              step="1"
              value={customerPrice}
              onChange={(event) => setCustomerPrice(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="client-share" className="mb-1.5 block">
              Your monthly share (₹)
            </Label>
            <Input
              id="client-share"
              name="partnerShare"
              type="number"
              inputMode="decimal"
              min="0"
              max="1000000"
              step="1"
              value={partnerShare}
              onChange={(event) => setPartnerShare(event.target.value)}
              required
              aria-invalid={shareTooHigh}
            />
          </div>
        </div>

        <div
          className={`mt-4 grid gap-3 rounded-xl border p-4 sm:grid-cols-3 ${
            shareTooHigh
              ? 'border-red-200 bg-red-50'
              : 'border-warm-border bg-[hsl(30_40%_98%)]'
          }`}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              Restaurant pays
            </p>
            <p className="mt-1 font-display text-xl font-extrabold text-stone-900">
              {formatINR(priceNum)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              You keep
            </p>
            <p className="mt-1 font-display text-xl font-extrabold text-sage">
              {formatINR(shareNum)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
              MENQUO share
            </p>
            <p className="mt-1 font-display text-xl font-extrabold text-stone-900">
              {formatINR(fee)}
            </p>
          </div>
          {shareTooHigh && (
            <p className="text-xs font-medium text-red-700 sm:col-span-3">
              Your share cannot be more than the customer price.
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4">
          <div>
            <p className="text-sm font-semibold text-stone-900">
              Keep managing this restaurant after the owner claims
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
              You can always manage the menu while onboarding. If this is on, you&apos;ll also get
              delegated access after they claim. They can turn it off at any time.
            </p>
          </div>
          <Switch
            checked={retains}
            onCheckedChange={setRetains}
            aria-label="Keep management access after claim"
          />
        </div>
      </section>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-stone-500">
          The restaurant starts on a 30-day free trial. No card required, no charge today.
        </p>
        <Button
          type="submit"
          size="lg"
          className="rounded-full px-6"
          disabled={pending || shareTooHigh || !name.trim()}
        >
          <Sparkles className="size-4" />
          {pending ? 'Creating client…' : 'Create client restaurant'}
        </Button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function ClientTermsForm({
  relationshipId,
  plans,
  claimed,
  initialCustomerPrice,
  initialPartnerShare,
  initialPlanId,
  initialRetains,
  canEdit,
}: {
  relationshipId: number;
  plans: PlanOption[];
  claimed: boolean;
  initialCustomerPrice: number;
  initialPartnerShare: number;
  initialPlanId: number | null;
  initialRetains: boolean;
  canEdit: boolean;
}) {
  const { run, pending } = useAction();
  const [planId, setPlanId] = useState(String(initialPlanId ?? plans[0]?.id ?? ''));
  const [customerPrice, setCustomerPrice] = useState(String(initialCustomerPrice));
  const [partnerShare, setPartnerShare] = useState(String(initialPartnerShare));
  const [retains, setRetains] = useState(initialRetains);

  const priceNum = Number(customerPrice) || 0;
  const shareNum = Number(partnerShare) || 0;
  const invalid = shareNum > priceNum;
  const fee = Math.max(0, Math.round((priceNum - shareNum) * 100) / 100);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('relationshipId', String(relationshipId));
    fd.set('planId', planId);
    fd.set('customerFacingPrice', customerPrice);
    fd.set('partnerShare', partnerShare);
    fd.set('retainsAccess', retains ? 'true' : 'false');
    await run(updateClientTerms, fd, {
      successMessage: 'Commercial terms updated.',
    });
  }

  if (!canEdit) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Customer price
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
            {formatINR(initialCustomerPrice)}
            <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
          </p>
        </div>
        <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            Your share
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
            {formatINR(initialPartnerShare)}
            <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
          </p>
        </div>
        <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
            MENQUO share
          </p>
          <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
            {formatINR(Math.max(0, initialCustomerPrice - initialPartnerShare))}
            <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
          </p>
        </div>
        <p className="text-xs leading-relaxed text-stone-500 sm:col-span-3">
          Partner accounts have view-only access to commercial terms. Ask the partner owner to make
          changes.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="terms-plan" className="mb-1.5 block">
            Plan
          </Label>
          <select
            id="terms-plan"
            value={planId}
            onChange={(event) => setPlanId(event.target.value)}
            disabled={claimed}
            className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} — {formatINR(plan.price)}/{plan.interval}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-stone-500">
            {claimed
              ? 'The owner manages plan changes from their billing page.'
              : 'Changes apply to the client’s trial subscription.'}
          </p>
        </div>
        <div>
          <Label htmlFor="terms-price" className="mb-1.5 block">
            Customer price (₹/month)
          </Label>
          <Input
            id="terms-price"
            type="number"
            inputMode="decimal"
            min="1"
            max="1000000"
            step="1"
            value={customerPrice}
            onChange={(event) => setCustomerPrice(event.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="terms-share" className="mb-1.5 block">
            Your share (₹/month)
          </Label>
          <Input
            id="terms-share"
            type="number"
            inputMode="decimal"
            min="0"
            max="1000000"
            step="1"
            value={partnerShare}
            onChange={(event) => setPartnerShare(event.target.value)}
            required
            aria-invalid={invalid}
          />
        </div>
      </div>

      <div
        className={`flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border px-4 py-3 text-xs ${
          invalid
            ? 'border-red-200 bg-red-50 text-red-700'
            : 'border-warm-border bg-[hsl(30_40%_98%)] text-stone-600'
        }`}
      >
        {invalid ? (
          <span className="font-medium">Your share cannot be greater than the customer price.</span>
        ) : (
          <>
            <span>
              Restaurant pays <strong className="text-stone-900">{formatINR(priceNum)}</strong>
            </span>
            <span>
              You keep <strong className="text-sage">{formatINR(shareNum)}</strong>
            </span>
            <span>
              MENQUO share <strong className="text-stone-900">{formatINR(fee)}</strong>
            </span>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Delegated management access
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
            {claimed
              ? 'The restaurant owner can also change this from their Team & access page. Turning it off never affects attribution or billing.'
              : 'While unclaimed you can always manage this restaurant. Your choice here applies after the owner claims it.'}
          </p>
        </div>
        <Switch
          checked={retains}
          onCheckedChange={setRetains}
          aria-label="Delegated management access"
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" className="rounded-full" disabled={pending || invalid}>
          <Save className="size-4" />
          {pending ? 'Saving…' : 'Save terms'}
        </Button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

export function ClientInvitePanel({
  relationshipId,
  ownerEmail,
  initialUrl,
  hasPendingInvite,
}: {
  relationshipId: number;
  ownerEmail: string;
  initialUrl: string | null;
  hasPendingInvite: boolean;
}) {
  const { run, pending } = useAction();
  const [url, setUrl] = useState<string | null>(initialUrl);

  async function regenerate() {
    const fd = new FormData();
    fd.set('relationshipId', String(relationshipId));
    const result = await run(resendClientInvite, fd, {
      refresh: false,
      successMessage: null,
    });
    if (result.ok) {
      const data = result.data as { url?: string } | undefined;
      if (data?.url) setUrl(data.url);
    }
  }

  return (
    <div className="rounded-2xl border border-primary/25 bg-primary/[0.045] p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary ring-1 ring-primary/15">
          <KeyRound className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold text-stone-900">
            Owner claim link
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            {hasPendingInvite && url
              ? 'Share this private link with the restaurant owner. They’ll sign in or sign up with the invited email to claim ownership and go live.'
              : 'Generate a private claim link, then share it with the restaurant owner. They’ll sign in or sign up with the invited email to claim ownership.'}
          </p>

          {url ? (
            <>
              <div className="mt-3 rounded-xl border border-warm-border bg-white p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                  For {ownerEmail}
                </p>
                <p className="mt-1 break-all font-mono text-xs leading-relaxed text-stone-700">
                  {url}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton value={url} label="Copy claim link" variant="default" className="px-4" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full bg-white"
                  onClick={regenerate}
                  disabled={pending}
                >
                  <RefreshCw className="size-3.5" />
                  New link
                </Button>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <Button
                type="button"
                size="sm"
                className="rounded-full"
                onClick={regenerate}
                disabled={pending}
              >
                <Link2 className="size-3.5" />
                {pending ? 'Creating link…' : 'Create claim link'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function PartnerAccessBadge({
  retainsManagementAccess,
}: {
  retainsManagementAccess: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
      <ShieldCheck className="size-3.5 text-primary" />
      {retainsManagementAccess ? 'Management access on' : 'Management access off'}
    </span>
  );
}

void Users;
void Check;
