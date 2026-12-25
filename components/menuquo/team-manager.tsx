'use client';

import { useState, type FormEvent } from 'react';
import {
  Building2,
  Check,
  Clock,
  Copy,
  Info,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { CopyButton } from '@/components/menuquo/copy-button';
import { StatusPill } from '@/components/menuquo/status-pill';
import { useAction } from '@/hooks/use-action';
import {
  inviteTeamMember,
  removeTeamMember,
  revokeInvitation,
  setPartnerAccess,
} from '@/lib/actions/team';
import { formatDate, formatINR, initials, titleCase } from '@/lib/utils';

export type TeamMemberDTO = {
  id: number;
  userId: number;
  role: string;
  name: string;
  email: string;
  joinedAt: string | null;
  isCurrentUser: boolean;
};

export type TeamInviteDTO = {
  id: number;
  email: string;
  role: string;
  createdAt: string;
  expiresAt: string;
};

export type PartnerAccessDTO = {
  partnerId: number;
  companyName: string;
  partnerName: string;
  partnerEmail: string;
  status: string;
  retainsManagementAccess: boolean;
  customerFacingPrice: number;
  partnerShare: number;
  menquoFee: number;
} | null;

const ROLE_COPY: Record<string, string> = {
  owner: 'Full control, including team and billing',
  manager: 'Can edit the menu, QR codes and profile',
  staff: 'View-only access to the dashboard',
};

function roleBadge(role: string) {
  if (role === 'owner') return 'bg-primary/10 text-primary ring-primary/20';
  if (role === 'manager' || role === 'partner_manager')
    return 'bg-amber-50 text-amber-700 ring-amber-200';
  return 'bg-stone-100 text-stone-600 ring-stone-200';
}

function roleLabel(role: string) {
  if (role === 'partner_manager') return 'Partner manager';
  return titleCase(role);
}

export function TeamManager({
  members,
  invitations,
  partner,
}: {
  members: TeamMemberDTO[];
  invitations: TeamInviteDTO[];
  partner: PartnerAccessDTO;
}) {
  const { run, pending } = useAction();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'staff' | 'manager'>('staff');
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [partnerBusy, setPartnerBusy] = useState(false);

  function openInvite() {
    setInviteEmail('');
    setInviteRole('staff');
    setCreatedUrl(null);
    setInviteOpen(true);
  }

  function closeInvite(nextOpen: boolean) {
    setInviteOpen(nextOpen);
    if (!nextOpen) {
      setCreatedUrl(null);
      setInviteEmail('');
    }
  }

  async function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('email', inviteEmail);
    fd.set('role', inviteRole);
    const result = await run(inviteTeamMember, fd, { successMessage: null });
    if (result.ok) {
      const data = result.data as { url?: string } | undefined;
      setCreatedUrl(data?.url ?? null);
    }
  }

  async function handleRevoke(invite: TeamInviteDTO) {
    if (!window.confirm(`Revoke the pending invitation for ${invite.email}?`)) return;
    const fd = new FormData();
    fd.set('id', String(invite.id));
    await run(revokeInvitation, fd, { successMessage: 'Invitation revoked.' });
  }

  async function handleRemove(member: TeamMemberDTO) {
    if (!window.confirm(`Remove ${member.name || member.email} from this restaurant?`)) return;
    const fd = new FormData();
    fd.set('id', String(member.id));
    await run(removeTeamMember, fd, { successMessage: 'Team member removed.' });
  }

  async function togglePartnerAccess(retains: boolean) {
    const fd = new FormData();
    fd.set('retains', retains ? 'true' : 'false');
    setPartnerBusy(true);
    await run(setPartnerAccess, fd, { successMessage: null });
    setPartnerBusy(false);
  }

  return (
    <div className="space-y-6">
      {/* Roles explainer */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ['owner', ShieldCheck, 'Full control of the restaurant, team and billing'],
            ['manager', UserPlus, 'Edits menu, QR codes and restaurant profile'],
            ['staff', Users, 'Can open the dashboard but cannot make changes'],
          ] as const
        ).map(([role, Icon, description]) => (
          <div
            key={role}
            className="rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-4" />
            </span>
            <p className="mt-3 text-sm font-semibold text-stone-900">{roleLabel(role)}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{description}</p>
          </div>
        ))}
      </div>

      {/* Members */}
      <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex flex-col gap-3 border-b border-warm-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-display text-base font-bold text-stone-900">Team members</h2>
            <p className="mt-0.5 text-xs text-stone-500">
              {members.length} {members.length === 1 ? 'person has' : 'people have'} access to this
              restaurant
            </p>
          </div>
          <Button type="button" size="sm" className="w-fit rounded-full" onClick={openInvite}>
            <UserPlus className="size-3.5" />
            Invite team member
          </Button>
        </div>

        <ul className="divide-y divide-warm-border/70">
          {members.map((member) => (
            <li key={member.id} className="flex items-center gap-3 px-5 py-4 sm:px-6">
              <Avatar className="size-9">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials(member.name || member.email)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {member.name || member.email.split('@')[0]}
                    {member.isCurrentUser && (
                      <span className="ml-1.5 text-xs font-normal text-stone-400">(you)</span>
                    )}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${roleBadge(member.role)}`}
                  >
                    {roleLabel(member.role)}
                  </span>
                </div>
                <p className="truncate text-xs text-stone-500">{member.email}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden text-xs text-stone-400 sm:inline">
                  {member.joinedAt ? `Joined ${formatDate(member.joinedAt)}` : '—'}
                </span>
                {member.role !== 'owner' && (
                  <button
                    type="button"
                    onClick={() => handleRemove(member)}
                    disabled={pending}
                    className="inline-flex size-8 items-center justify-center rounded-lg border border-warm-border text-stone-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    title={`Remove ${member.name || member.email}`}
                    aria-label={`Remove ${member.name || member.email}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Pending invitations */}
      <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex items-center gap-2.5 border-b border-warm-border px-5 py-4 sm:px-6">
          <Mail className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">
            Pending invitations
          </h2>
        </div>

        {invitations.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-stone-500">
            No pending invitations. Invited people appear here until they accept.
          </p>
        ) : (
          <ul className="divide-y divide-warm-border/70">
            {invitations.map((invite) => (
              <li key={invite.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-stone-900">{invite.email}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${roleBadge(invite.role)}`}
                    >
                      {roleLabel(invite.role)}
                    </span>
                    <StatusPill status="pending" />
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <Clock className="size-3" />
                    Invited {formatDate(invite.createdAt)} · Expires {formatDate(invite.expiresAt)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit rounded-full bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => handleRevoke(invite)}
                  disabled={pending}
                >
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Partner relationship */}
      <section className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
        <div className="flex items-center gap-2.5 border-b border-warm-border px-5 py-4 sm:px-6">
          <Building2 className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Partner access</h2>
        </div>

        {!partner ? (
          <div className="px-5 py-8 sm:px-6">
            <p className="text-sm text-stone-600">
              No partner is linked to this restaurant. If a MENQUO partner helped set up your
              menu, their attribution and any delegated access will appear here.
            </p>
          </div>
        ) : (
          <div className="px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-sage">
                  <Building2 className="size-5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-bold text-stone-900">
                      {partner.companyName || 'Partner'}
                    </p>
                    <StatusPill status={partner.status} label={titleCase(partner.status)} />
                  </div>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {partner.partnerName || 'Partner'} · {partner.partnerEmail}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                  Customer price
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
                  {formatINR(partner.customerFacingPrice)}
                  <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
                </p>
              </div>
              <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                  Partner share
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
                  {formatINR(partner.partnerShare)}
                  <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
                </p>
              </div>
              <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-400">
                  MENQUO fee
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-stone-900">
                  {formatINR(partner.menquoFee)}
                  <span className="font-sans text-xs font-normal text-stone-500"> / month</span>
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-primary ring-1 ring-warm-border">
                  {partner.retainsManagementAccess ? (
                    <Check className="size-4" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {partner.companyName || 'This partner'} can manage this restaurant
                  </p>
                  <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-stone-500">
                    {partner.retainsManagementAccess
                      ? 'They can currently open this workspace and edit the menu, QR codes and profile. They cannot manage your team or billing.'
                      : 'Delegated management access is off. The partner cannot open this restaurant’s workspace.'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-xs font-medium text-stone-500">
                  {partner.retainsManagementAccess ? 'Access on' : 'Access off'}
                </span>
                <Switch
                  checked={partner.retainsManagementAccess}
                  onCheckedChange={togglePartnerAccess}
                  disabled={partnerBusy}
                  aria-label="Partner management access"
                />
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-100">
              <Info className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <p>
                <span className="font-semibold">Revoking access is safe.</span> Turning off
                partner management access only removes their entry to this workspace. Your
                restaurant, plan, partner attribution and billing history stay exactly as they
                are.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Invite dialog */}
      <Dialog open={inviteOpen} onOpenChange={closeInvite}>
        <DialogContent className="max-w-md rounded-2xl">
          {createdUrl ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">Invitation ready</DialogTitle>
                <DialogDescription>
                  Share this private link with {inviteEmail} as{' '}
                  {inviteRole === 'manager' ? 'a manager' : 'a staff member'}. It expires in 7
                  days and works once.
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] p-3">
                <p className="break-all font-mono text-xs leading-relaxed text-stone-700">
                  {createdUrl}
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-sage-soft px-3.5 py-3 text-xs leading-relaxed text-[hsl(145_55%_24%)]">
                <Check className="mt-0.5 size-4 shrink-0" />
                <p>
                  They’ll create an account (or sign in) with <strong>{inviteEmail}</strong> to
                  accept. We don’t send emails yet, so share the link yourself.
                </p>
              </div>

              <DialogFooter className="gap-2 sm:gap-2">
                <Button asChild variant="outline" className="rounded-full">
                  <a href={createdUrl} target="_blank" rel="noreferrer">
                    Open link
                  </a>
                </Button>
                <CopyButton
                  value={createdUrl}
                  label="Copy invite link"
                  variant="default"
                  size="default"
                  className="px-4"
                />
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">Invite a team member</DialogTitle>
                <DialogDescription>
                  Create a private link they can use to join this restaurant. No email is sent
                  automatically.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={submitInvite} className="space-y-4">
                <div>
                  <Label htmlFor="invite-email" className="mb-1.5 block">
                    Email address
                  </Label>
                  <Input
                    id="invite-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => setInviteEmail(event.target.value)}
                    placeholder="teammate@restaurant.in"
                    required
                    maxLength={255}
                    autoFocus
                  />
                </div>

                <div>
                  <Label className="mb-2 block">Role</Label>
                  <div className="space-y-2">
                    {(['staff', 'manager'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setInviteRole(role)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                          inviteRole === role
                            ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                            : 'border-warm-border bg-white hover:border-stone-300'
                        }`}
                        aria-pressed={inviteRole === role}
                      >
                        <span
                          className={`mt-0.5 flex size-4 items-center justify-center rounded-full border ${
                            inviteRole === role
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-stone-300'
                          }`}
                        >
                          {inviteRole === role && <span className="size-1.5 rounded-full bg-white" />}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-stone-900">
                            {roleLabel(role)}
                          </span>
                          <span className="block text-xs text-stone-500">{ROLE_COPY[role]}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => closeInvite(false)}
                    disabled={pending}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="rounded-full" disabled={pending}>
                    {pending ? 'Creating link…' : 'Create invite link'}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
