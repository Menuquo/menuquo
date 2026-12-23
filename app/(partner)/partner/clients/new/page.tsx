import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import { db } from '@/lib/db/drizzle';
import { plans as plansTable } from '@/lib/db/schema';
import { NewClientForm } from '@/components/menuquo/partner-forms';
import { PageHeader } from '@/components/menuquo/page-header';
import { requirePartner } from '@/lib/auth/access';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Add a client' };

export default async function NewPartnerClientPage() {
  await requirePartner();

  const planRows = await db
    .select()
    .from(plansTable)
    .where(eq(plansTable.isActive, true))
    .orderBy(asc(plansTable.sortOrder));

  const plans = planRows.map((plan) => ({
    id: plan.id,
    key: plan.key,
    name: plan.name,
    price: plan.price,
    interval: plan.interval,
  }));

  return (
    <div>
      <Link
        href="/partner/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Back to clients
      </Link>
      <PageHeader
        eyebrow="Onboard a client"
        title="Add a client restaurant"
        description="Create the restaurant, choose their plan and set your monthly share. They get a private claim link to take ownership."
      />
      <NewClientForm plans={plans} />
    </div>
  );
}
