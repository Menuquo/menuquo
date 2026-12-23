import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/menuquo/page-header';
import {
  AccountDetailsForm,
  DeleteAccountForm,
  PasswordForm,
} from '@/components/menuquo/settings-forms';
import { requireWorkspace } from '@/lib/auth/access';
import { accessLabel } from '@/lib/auth/roles';
import { titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const workspace = await requireWorkspace('view');
  const { user, access } = workspace;

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Account settings"
        description="Manage your MENQUO login, password and account deletion."
      />

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Looking for restaurant details, QR codes or team access?
          </p>
          <p className="mt-0.5 text-xs text-stone-500">
            You’re signed in as <span className="font-medium text-stone-700">{titleCase(user.role)}</span>{' '}
            with {accessLabel(access).toLowerCase()} access to {workspace.restaurant.name}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {access !== 'staff' && access !== 'viewer' && (
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-warm-border bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-primary/30 hover:text-primary"
            >
              Restaurant profile
              <ArrowRight className="size-3" />
            </Link>
          )}
          <Link
            href="/dashboard/team"
            className="inline-flex items-center gap-1.5 rounded-full border border-warm-border bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-primary/30 hover:text-primary"
          >
            Team &amp; access
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      <div className="space-y-5">
        <AccountDetailsForm name={user.name ?? ''} email={user.email} />
        <PasswordForm />
        <DeleteAccountForm />
      </div>
    </div>
  );
}
