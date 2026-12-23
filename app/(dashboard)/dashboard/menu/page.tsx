import Link from 'next/link';
import { ExternalLink, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MenuManager, type MenuCategoryDTO, type MenuItemDTO } from '@/components/menuquo/menu-manager';
import { PageHeader } from '@/components/menuquo/page-header';
import { requireWorkspace } from '@/lib/auth/access';
import { hasAccess } from '@/lib/auth/roles';
import { getMenuCategoriesWithItems } from '@/lib/data/workspace';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Menu' };

export default async function MenuPage() {
  const workspace = await requireWorkspace('view');
  const groups = await getMenuCategoriesWithItems(workspace.restaurant.id);
  const canEdit = hasAccess(workspace.access, 'edit');

  const categories: MenuCategoryDTO[] = groups.map(({ category }) => ({
    id: category.id,
    name: category.name,
    description: category.description,
    displayOrder: category.displayOrder,
  }));

  const items: MenuItemDTO[] = groups.flatMap(({ items: groupItems }) =>
    groupItems.map((item) => ({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      price: item.price,
      imageUrl: item.imageUrl,
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isGlutenFree: item.isGlutenFree,
      spiceLevel: item.spiceLevel,
      calories: item.calories,
      allergens: item.allergens ?? [],
    }))
  );

  return (
    <div>
      <PageHeader
        eyebrow="Menu management"
        title="Your menu"
        description={
          canEdit
            ? 'Add dishes, update prices and mark items sold out. Everything saves to your live menu instantly.'
            : 'Browse the menu for this restaurant. Your role has view-only access.'
        }
        actions={
          workspace.restaurant.status === 'active' ? (
            <Button asChild variant="outline" className="rounded-full bg-white">
              <Link href={`/r/${workspace.restaurant.slug}`} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" />
                Preview public menu
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline" className="rounded-full bg-white">
              <Link href="/dashboard/profile">
                <Plus className="size-4" />
                Complete profile
              </Link>
            </Button>
          )
        }
      />

      <MenuManager categories={categories} items={items} canEdit={canEdit} />
    </div>
  );
}
