import { AppShell } from '@/components/menuquo/app-shell';
import { getPartnerForUser, requireWorkspace } from '@/lib/auth/access';
import { accessLabel } from '@/lib/auth/roles';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const workspace = await requireWorkspace('view');
  const partner = await getPartnerForUser(workspace.user.id);

  const subtitle = `${accessLabel(workspace.access)}${
    workspace.plan ? ` · ${workspace.plan.name} plan` : ''
  }`;

  return (
    <AppShell
      workspace="restaurant"
      user={{ name: workspace.user.name, email: workspace.user.email }}
      title={workspace.restaurant.name}
      subtitle={subtitle}
      restaurants={workspace.all.map((item) => ({
        id: item.restaurant.id,
        name: item.restaurant.name,
        slug: item.restaurant.slug,
        access: item.access,
        accessLabel: accessLabel(item.access),
      }))}
      activeRestaurantId={workspace.restaurant.id}
      publicSlug={
        workspace.restaurant.status === 'active'
          ? workspace.restaurant.slug
          : null
      }
      showPartnerLink={
        Boolean(partner) ||
        workspace.user.role === 'partner' ||
        workspace.user.role === 'partner_staff'
      }
    >
      {children}
    </AppShell>
  );
}
