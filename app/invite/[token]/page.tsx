import Link from 'next/link';
import { and, eq, isNull } from 'drizzle-orm';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  KeyRound,
  ShieldCheck,
  Store,
  UserPlus,
} from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { restaurants, users } from '@/lib/db/schema';
import { Button } from '@/components/ui/button';
import { Logo, LogoMark } from '@/components/menuquo/logo';
import {
  AcceptInviteButton,
  SwitchAccountButton,
} from '@/components/menuquo/invite-actions';
import { getUser } from '@/lib/db/queries';
import {
  getInvitationByToken,
  invitationEmailMatches,
  invitationIsUsable,
} from '@/lib/auth/invitations';
import { homePathForRole } from '@/lib/auth/access';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'You’re invited · MENQUO' };

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[hsl(32_45%_98%)]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <Link
          href="/pricing"
          className="text-xs font-medium text-stone-500 transition-colors hover:text-primary"
        >
          MENQUO for restaurants
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pb-16 pt-4 sm:items-center sm:pt-0">
        <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-warm-border bg-white shadow-[0_24px_60px_-32px_rgb(43_26_18_/_0.45)]">
          {children}
        </div>
      </main>
      <footer className="pb-6 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">
        Powered by MENQUO
      </footer>
    </div>
  );
}

function BrandBand({
  icon,
  eyebrow,
  title,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <div className="relative overflow-hidden bg-[linear-gradient(145deg,hsl(22_55%_15%),hsl(22_65%_23%)_52%,hsl(25_75%_36%))] px-6 py-7 text-white sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(circle,hsl(32_90%_65%/0.35),transparent_65%)]"
      />
      <div className="relative flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-orange-100 ring-1 ring-white/15">
          {icon}
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-orange-200">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight">
            {title}
          </h1>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(30_45%_96%)] text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
          {label}
        </p>
        <div className="mt-0.5 text-sm font-medium text-stone-900">{value}</div>
      </div>
    </div>
  );
}

function InvalidCard({ message }: { message: string }) {
  return (
    <Shell>
      <BrandBand
        icon={<AlertCircle className="size-6" />}
        eyebrow="Invitation"
        title="This link isn’t valid"
      />
      <div className="p-6 sm:p-8">
        <p className="text-sm leading-relaxed text-stone-600">{message}</p>
        <p className="mt-3 text-sm leading-relaxed text-stone-500">
          Ask the person who invited you to share a fresh link, or sign in if you already have an
          account.
        </p>
        <div className="mt-6 grid gap-2.5">
          <Button asChild size="lg" className="h-12 w-full rounded-full">
            <Link href="/sign-in">
              Sign in to MENQUO
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full rounded-full bg-white">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    </Shell>
  );
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const row = await getInvitationByToken(token);
  if (!row) {
    return (
      <InvalidCard message="We couldn’t find an invitation for this link. It may have been mistyped or removed." />
    );
  }

  const { invitation, restaurant } = row;
  const user = await getUser();
  const isOwnershipClaim = invitation.type === 'partner_to_restaurant';
  const usable = invitationIsUsable(invitation);
  const invitePath = `/invite/${token}`;

  // Already claimed by someone else?
  if (isOwnershipClaim && restaurant?.ownerId && restaurant.ownerId !== user?.id) {
    return (
      <Shell>
        <BrandBand
          icon={<Store className="size-6" />}
          eyebrow="Owner claim"
          title="This restaurant has already been claimed"
        />
        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-stone-600">
            {restaurant.name} has already been claimed by its owner, so this claim link can’t be
            used again. If you think that’s a mistake, contact the partner who invited you or the
            MENQUO team.
          </p>
          <div className="mt-6 grid gap-2.5">
            {user ? (
              <Button asChild size="lg" className="h-12 w-full rounded-full">
                <Link href={homePathForRole(user.role)}>
                  Go to your workspace
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="h-12 w-full rounded-full">
                <Link href="/sign-in">
                  Sign in to MENQUO
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="w-full rounded-full bg-white">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  // Already claimed by this signed-in user?
  if (restaurant && isOwnershipClaim && restaurant.ownerId === user?.id) {
    return (
      <Shell>
        <BrandBand
          icon={<CheckCircle2 className="size-6" />}
          eyebrow="Owner claim"
          title="You already own this restaurant"
        />
        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-stone-600">
            {restaurant.name} is already linked to your account, so there’s nothing left to claim.
          </p>
          <Button asChild size="lg" className="mt-6 h-12 w-full rounded-full">
            <Link href="/dashboard">
              Open your dashboard
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Shell>
    );
  }

  // Not usable (expired / revoked / accepted / declined)
  if (!usable || !restaurant) {
    const expired =
      invitation.status === 'expired' ||
      (invitation.status === 'pending' && invitation.expiresAt.getTime() <= Date.now());
    return (
      <Shell>
        <BrandBand
          icon={<Clock className="size-6" />}
          eyebrow="Invitation"
          title={
            invitation.status === 'accepted'
              ? 'This invitation was already accepted'
              : expired
                ? 'This invitation has expired'
                : 'This invitation is no longer active'
          }
        />
        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-stone-600">
            {invitation.status === 'accepted'
              ? 'This link has already been used. If that was you, sign in to open your workspace. Otherwise, ask for a new invitation.'
              : expired
                ? `Invitations are valid for a limited time and this one expired on ${formatDate(invitation.expiresAt)}. Ask the person who invited you to generate a new link.`
                : 'This invitation can’t be used right now. Ask the person who invited you to send a new link.'}
          </p>
          <div className="mt-6 grid gap-2.5">
            {user ? (
              <Button asChild size="lg" className="h-12 w-full rounded-full">
                <Link href={homePathForRole(user.role)}>
                  Go to your workspace
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="h-12 w-full rounded-full">
                <Link href={`/sign-in?next=${encodeURIComponent(invitePath)}&email=${encodeURIComponent(invitation.email)}`}>
                  Sign in
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
            <Button asChild variant="outline" className="w-full rounded-full bg-white">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  // Usable — build the summary
  const targetUserRows = await db
    .select({ name: users.name })
    .from(users)
    .where(and(eq(users.email, invitation.email), isNull(users.deletedAt)))
    .limit(1);
  const hasExistingAccount = targetUserRows.length > 0;

  const partnerCompany = row.partner?.companyName || null;
  const inviterName = row.invitedByUser?.name || null;
  const inviterEmail = row.invitedByUser?.email || null;
  const roleLabel = isOwnershipClaim
    ? 'Restaurant owner'
    : invitation.role === 'manager'
      ? 'Manager'
      : 'Staff';

  const summary = (
    <div className="mt-5 space-y-4 rounded-2xl border border-warm-border bg-[hsl(30_40%_98.5%)] p-4">
      <DetailRow
        icon={<Store className="size-4" />}
        label="Restaurant"
        value={
          <>
            {restaurant.name}
            <span className="block text-xs font-normal text-stone-500">/r/{restaurant.slug}</span>
          </>
        }
      />
      <DetailRow
        icon={isOwnershipClaim ? <KeyRound className="size-4" /> : <UserPlus className="size-4" />}
        label="Your role after accepting"
        value={roleLabel}
      />
      <DetailRow
        icon={<Building2 className="size-4" />}
        label="Invited by"
        value={
          <>
            {inviterName || inviterEmail || 'MENQUO'}
            {partnerCompany && (
              <span className="block text-xs font-normal text-stone-500">
                {partnerCompany} · MENQUO partner
              </span>
            )}
          </>
        }
      />
      <DetailRow
        icon={<Clock className="size-4" />}
        label="Invitation expires"
        value={formatDate(invitation.expiresAt)}
      />
    </div>
  );

  const title = isOwnershipClaim
    ? `Claim ${restaurant.name} on MENQUO`
    : `Join ${restaurant.name} on MENQUO`;
  const eyebrow = isOwnershipClaim ? 'Owner claim invitation' : 'Team invitation';
  const intro = isOwnershipClaim
    ? `You’ve been invited to take ownership of ${restaurant.name}’s MENQUO workspace. Once you accept, the restaurant, its menu, team and billing become yours to manage.`
    : inviterName
      ? `${inviterName} invited you to help manage ${restaurant.name} on MENQUO.`
      : `You’ve been invited to help manage ${restaurant.name} on MENQUO.`;

  /* ---------- Signed out ---------- */
  if (!user) {
    const email = encodeURIComponent(invitation.email);
    return (
      <Shell>
        <BrandBand icon={<KeyRound className="size-6" />} eyebrow={eyebrow} title={title} />
        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-stone-600">{intro}</p>
          {summary}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/[0.045] px-3.5 py-3 text-xs leading-relaxed text-stone-600">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              This invitation is for <strong className="text-stone-900">{invitation.email}</strong>.
              Sign in or create an account with that email to accept it.
            </p>
          </div>

          <div className="mt-6 grid gap-2.5">
            {hasExistingAccount ? (
              <>
                <Button asChild size="lg" className="h-12 w-full rounded-full text-base font-semibold">
                  <Link
                    href={`/sign-in?next=${encodeURIComponent(invitePath)}&email=${email}`}
                  >
                    Sign in to accept
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full rounded-full bg-white">
                  <Link href={`/sign-up?inviteToken=${encodeURIComponent(token)}&email=${email}`}>
                    Create a new account instead
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild size="lg" className="h-12 w-full rounded-full text-base font-semibold">
                  <Link href={`/sign-up?inviteToken=${encodeURIComponent(token)}&email=${email}`}>
                    Create account &amp; accept
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full rounded-full bg-white">
                  <Link href={`/sign-in?next=${encodeURIComponent(invitePath)}&email=${email}`}>
                    I already have an account
                  </Link>
                </Button>
              </>
            )}
          </div>
          <p className="mt-4 text-center text-xs text-stone-400">
            By accepting you agree to MENQUO’s fair-use and acceptable-use policies.
          </p>
        </div>
      </Shell>
    );
  }

  /* ---------- Signed in, wrong email ---------- */
  if (!invitationEmailMatches(invitation, user.email)) {
    const switchHref = `/sign-in?next=${encodeURIComponent(invitePath)}&email=${encodeURIComponent(invitation.email)}`;
    return (
      <Shell>
        <BrandBand icon={<KeyRound className="size-6" />} eyebrow={eyebrow} title={title} />
        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-stone-600">{intro}</p>
          {summary}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <p>
              You’re signed in as <strong>{user.email}</strong>, but this invitation was sent to{' '}
              <strong>{invitation.email}</strong>. Sign out and sign in with the invited email to
              accept it.
            </p>
          </div>

          <div className="mt-6 grid gap-2.5">
            <SwitchAccountButton nextHref={switchHref} />
            <Button asChild variant="ghost" className="w-full rounded-full">
              <Link href={homePathForRole(user.role)}>Keep my current account</Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  /* ---------- Signed in, matching email ---------- */
  return (
    <Shell>
      <BrandBand icon={<KeyRound className="size-6" />} eyebrow={eyebrow} title={title} />
      <div className="p-6 sm:p-8">
        <p className="text-sm leading-relaxed text-stone-600">{intro}</p>
        {summary}

        {isOwnershipClaim && partnerCompany && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-100">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <p>
              <strong>{partnerCompany}</strong> onboarded your restaurant and remains attributed as
              your partner. Accepting makes you the owner — you control the team, billing and
              whether your partner keeps delegated dashboard access.
            </p>
          </div>
        )}

        {!isOwnershipClaim && (
          <div className="mt-5 rounded-xl bg-[hsl(30_45%_96%)] px-3.5 py-3 text-xs leading-relaxed text-stone-600">
            Accepting adds you to the team as <strong>{roleLabel.toLowerCase()}</strong>. You can
            leave the team at any time from your account settings.
          </div>
        )}

        <div className="mt-6 space-y-3">
          <AcceptInviteButton token={token} />
          <p className="text-center text-xs text-stone-400">
            Signed in as {user.email}
          </p>
        </div>
      </div>
    </Shell>
  );
}
