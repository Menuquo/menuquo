import { AppShell } from '@/components/menuquo/app-shell';
import { requireAdmin } from '@/lib/auth/access';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <AppShell
      workspace="admin"
      user={{ name: user.name, email: user.email }}
      title="MENQUO Admin"
      subtitle="Platform operations"
    >
      {children}
    </AppShell>
  );
}
