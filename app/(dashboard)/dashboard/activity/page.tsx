import { Activity, History } from 'lucide-react';
import { PageHeader, EmptyState } from '@/components/menuquo/page-header';
import { requireWorkspace } from '@/lib/auth/access';
import { getRestaurantActivity } from '@/lib/data/workspace';
import { formatDateTime, timeAgo, titleCase } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Activity' };

const ACTION_LABELS: Record<string, string> = {
  CREATE_RESTAURANT: 'Created the restaurant',
  UPDATE_RESTAURANT: 'Updated restaurant profile',
  UPDATE_RESTAURANT_SLUG: 'Changed the public menu link',
  CREATE_MENU_CATEGORY: 'Added a menu category',
  UPDATE_MENU_CATEGORY: 'Updated a menu category',
  DELETE_MENU_CATEGORY: 'Deleted a menu category',
  CREATE_MENU_ITEM: 'Added a menu item',
  UPDATE_MENU_ITEM: 'Updated a menu item',
  DELETE_MENU_ITEM: 'Removed a menu item',
  MARK_ITEM_AVAILABLE: 'Marked an item available',
  MARK_ITEM_UNAVAILABLE: 'Marked an item sold out',
  CREATE_QR_CODE: 'Created a QR code',
  DELETE_QR_CODE: 'Deleted a QR code',
  REGENERATE_QR_CODES: 'Refreshed QR codes',
  INVITE_TEAM_MEMBER: 'Invited a team member',
  REVOKE_INVITATION: 'Revoked an invitation',
  REMOVE_TEAM_MEMBER: 'Removed a team member',
  GRANT_PARTNER_ACCESS: 'Granted partner management access',
  REVOKE_PARTNER_ACCESS: 'Revoked partner management access',
  CLAIM_RESTAURANT: 'Claimed the restaurant',
  ACCEPT_INVITATION: 'Accepted an invitation',
  SIGN_IN: 'Signed in',
  SIGN_OUT: 'Signed out',
  UPDATE_PASSWORD: 'Changed account password',
  UPDATE_ACCOUNT: 'Updated account details',
  CREATE_CLIENT_RESTAURANT: 'Onboarded a client restaurant',
  UPDATE_CLIENT_TERMS: 'Updated client commercial terms',
  RESEND_OWNER_INVITE: 'Shared the owner claim link',
  ADMIN_SET_RESTAURANT_STATUS: 'Admin changed restaurant status',
  ADMIN_UPDATE_PARTNER_KYC: 'Admin updated partner KYC',
  DELETE_ACCOUNT: 'Deleted their account',
};

function describeMeta(meta: unknown): string | null {
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null;
  const entries = Object.entries(meta as Record<string, unknown>).filter(
    ([, value]) => value !== null && value !== undefined && value !== ''
  );
  if (entries.length === 0) return null;
  return entries
    .slice(0, 3)
    .map(([key, value]) => `${titleCase(key)}: ${String(value)}`)
    .join(' · ');
}

export default async function ActivityPage() {
  const workspace = await requireWorkspace('view');
  const logs = await getRestaurantActivity(workspace.restaurant.id, 80);

  return (
    <div>
      <PageHeader
        eyebrow="Audit trail"
        title="Activity"
        description="A chronological record of changes made to this restaurant, who made them and when."
      />

      {logs.length === 0 ? (
        <EmptyState
          icon={<History className="size-5" />}
          title="No activity recorded yet"
          description="Once you update the menu, invite team members or change your profile, the history will show up here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <ol className="divide-y divide-warm-border/70">
            {logs.map((log) => {
              const meta = describeMeta(log.metadata);
              return (
                <li key={log.id} className="flex items-start gap-3.5 px-4 py-4 sm:px-6">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Activity className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="text-sm font-semibold text-stone-900">
                        {ACTION_LABELS[log.action] || titleCase(log.action)}
                      </p>
                      <time
                        dateTime={new Date(log.createdAt).toISOString()}
                        title={formatDateTime(log.createdAt)}
                        className="shrink-0 text-xs text-stone-400"
                      >
                        {timeAgo(log.createdAt)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {log.userName || log.userEmail || 'System'}
                      {log.userName && log.userEmail ? ` · ${log.userEmail}` : ''} ·{' '}
                      {formatDateTime(log.createdAt)}
                    </p>
                    {meta && (
                      <p className="mt-1.5 break-words rounded-lg bg-[hsl(30_40%_98%)] px-2.5 py-1.5 font-mono text-[11px] text-stone-500">
                        {meta}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
