'use server';

import { z } from 'zod';
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/drizzle';
import { menuCategories, menuItems } from '@/lib/db/schema';
import { logActivity } from '@/lib/db/queries';
import { getActionWorkspace } from '@/lib/auth/access';
import { actionError, actionOk, type ActionResult } from './types';

function checked(formData: FormData, key: string) {
  const value = formData.get(key);
  return value === 'on' || value === 'true' || value === '1';
}

function emptyToUndefined(value: FormDataEntryValue | null) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function revalidateMenu(slug: string) {
  revalidatePath('/dashboard/menu');
  revalidatePath('/dashboard');
  revalidatePath(`/r/${slug}`);
  revalidatePath('/r/[slug]', 'page');
}

/* ============================================================
   CATEGORIES
   ============================================================ */

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(100),
  description: z.string().trim().max(500).optional(),
});

export async function createCategory(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = categorySchema.safeParse({
    name: formData.get('name'),
    description: emptyToUndefined(formData.get('description')),
  });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const [maxRow] = await db
    .select({ max: sql<number>`coalesce(max(${menuCategories.displayOrder}), 0)` })
    .from(menuCategories)
    .where(
      and(
        eq(menuCategories.restaurantId, ctx.restaurant.id),
        isNull(menuCategories.deletedAt)
      )
    );

  const [created] = await db
    .insert(menuCategories)
    .values({
      restaurantId: ctx.restaurant.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      displayOrder: Number(maxRow?.max ?? 0) + 1,
      isActive: true,
    })
    .returning();

  await logActivity(ctx.restaurant.id, ctx.user.id, 'CREATE_MENU_CATEGORY', undefined, {
    categoryId: created?.id,
    name: parsed.data.name,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Category added.', { categoryId: created?.id });
}

export async function updateCategory(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = categorySchema
    .extend({ id: z.coerce.number().int().positive() })
    .safeParse({
      id: formData.get('id'),
      name: formData.get('name'),
      description: emptyToUndefined(formData.get('description')),
    });
  if (!parsed.success) return actionError(parsed.error.errors[0].message);

  const updated = await db
    .update(menuCategories)
    .set({
      name: parsed.data.name,
      description: parsed.data.description || null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(menuCategories.id, parsed.data.id),
        eq(menuCategories.restaurantId, ctx.restaurant.id),
        isNull(menuCategories.deletedAt)
      )
    )
    .returning({ id: menuCategories.id });

  if (updated.length === 0) return actionError('Category not found.');

  await logActivity(ctx.restaurant.id, ctx.user.id, 'UPDATE_MENU_CATEGORY', undefined, {
    categoryId: parsed.data.id,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Category updated.');
}

export async function deleteCategory(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid category.');

  const existing = await db
    .select({ id: menuCategories.id, name: menuCategories.name })
    .from(menuCategories)
    .where(
      and(
        eq(menuCategories.id, id),
        eq(menuCategories.restaurantId, ctx.restaurant.id),
        isNull(menuCategories.deletedAt)
      )
    )
    .limit(1);
  if (!existing[0]) return actionError('Category not found.');

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx
      .update(menuItems)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(menuItems.categoryId, id),
          eq(menuItems.restaurantId, ctx.restaurant.id),
          isNull(menuItems.deletedAt)
        )
      );
    await tx
      .update(menuCategories)
      .set({ deletedAt: now, updatedAt: now })
      .where(eq(menuCategories.id, id));
  });

  await logActivity(ctx.restaurant.id, ctx.user.id, 'DELETE_MENU_CATEGORY', undefined, {
    categoryId: id,
    name: existing[0].name,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk(`"${existing[0].name}" and its items were removed.`);
}

export async function moveCategory(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  const direction = formData.get('direction') === 'up' ? 'up' : 'down';
  if (!Number.isInteger(id)) return actionError('Invalid category.');

  const list = await db
    .select({ id: menuCategories.id })
    .from(menuCategories)
    .where(
      and(
        eq(menuCategories.restaurantId, ctx.restaurant.id),
        isNull(menuCategories.deletedAt)
      )
    )
    .orderBy(asc(menuCategories.displayOrder), asc(menuCategories.id));

  const index = list.findIndex((c) => c.id === id);
  if (index === -1) return actionError('Category not found.');
  const swapWith = direction === 'up' ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= list.length) {
    return actionOk('Already at the edge.');
  }

  const reordered = [...list];
  [reordered[index], reordered[swapWith]] = [reordered[swapWith], reordered[index]];

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i++) {
      await tx
        .update(menuCategories)
        .set({ displayOrder: i + 1, updatedAt: now })
        .where(eq(menuCategories.id, reordered[i].id));
    }
  });

  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Category order updated.');
}

/* ============================================================
   ITEMS
   ============================================================ */

const itemSchema = z.object({
  categoryId: z.coerce.number().int().positive('Choose a category'),
  name: z.string().trim().min(1, 'Item name is required').max(150),
  description: z.string().trim().max(1000).optional(),
  price: z.coerce
    .number({ invalid_type_error: 'Enter a valid price' })
    .finite('Enter a valid price')
    .min(0, 'Price cannot be negative')
    .max(1000000, 'Price is too large'),
  imageUrl: z
    .union([z.string().trim().url('Image must be a valid URL'), z.literal('')])
    .optional(),
  spiceLevel: z.coerce.number().int().min(0).max(5).default(0),
  calories: z
    .union([
      z.coerce.number().int().min(0).max(10000),
      z.literal('').transform(() => undefined),
      z.undefined(),
    ])
    .optional(),
  allergens: z.string().trim().max(300).optional(),
});

function parseItemForm(formData: FormData) {
  const rawCalories = formData.get('calories');
  return itemSchema.safeParse({
    categoryId: formData.get('categoryId'),
    name: formData.get('name'),
    description: emptyToUndefined(formData.get('description')),
    price: formData.get('price'),
    imageUrl: formData.get('imageUrl') ?? '',
    spiceLevel: formData.get('spiceLevel') || 0,
    calories:
      rawCalories === null || String(rawCalories).trim() === ''
        ? undefined
        : rawCalories,
    allergens: emptyToUndefined(formData.get('allergens')),
  });
}

function parseAllergens(value: string | undefined) {
  if (!value) return [] as string[];
  return value
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 20);
}

async function categoryBelongsToRestaurant(
  categoryId: number,
  restaurantId: number
) {
  const rows = await db
    .select({ id: menuCategories.id })
    .from(menuCategories)
    .where(
      and(
        eq(menuCategories.id, categoryId),
        eq(menuCategories.restaurantId, restaurantId),
        isNull(menuCategories.deletedAt)
      )
    )
    .limit(1);
  return rows.length > 0;
}

async function nextItemOrder(categoryId: number, restaurantId: number) {
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${menuItems.displayOrder}), 0)` })
    .from(menuItems)
    .where(
      and(
        eq(menuItems.categoryId, categoryId),
        eq(menuItems.restaurantId, restaurantId),
        isNull(menuItems.deletedAt)
      )
    );
  return Number(row?.max ?? 0) + 1;
}

export async function createMenuItem(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const parsed = parseItemForm(formData);
  if (!parsed.success) return actionError(parsed.error.errors[0].message);
  const d = parsed.data;

  if (!(await categoryBelongsToRestaurant(d.categoryId, ctx.restaurant.id))) {
    return actionError('Choose a valid category.');
  }

  const [created] = await db
    .insert(menuItems)
    .values({
      restaurantId: ctx.restaurant.id,
      categoryId: d.categoryId,
      name: d.name,
      description: d.description || null,
      price: d.price.toFixed(2),
      imageUrl: d.imageUrl || null,
      isAvailable: checked(formData, 'isAvailable'),
      isVegetarian: checked(formData, 'isVegetarian'),
      isVegan: checked(formData, 'isVegan'),
      isGlutenFree: checked(formData, 'isGlutenFree'),
      spiceLevel: d.spiceLevel,
      calories: d.calories ?? null,
      allergens: parseAllergens(d.allergens),
      displayOrder: await nextItemOrder(d.categoryId, ctx.restaurant.id),
    })
    .returning();

  await logActivity(ctx.restaurant.id, ctx.user.id, 'CREATE_MENU_ITEM', undefined, {
    itemId: created?.id,
    name: d.name,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Item added to the menu.', { itemId: created?.id });
}

export async function updateMenuItem(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid item.');

  const parsed = parseItemForm(formData);
  if (!parsed.success) return actionError(parsed.error.errors[0].message);
  const d = parsed.data;

  if (!(await categoryBelongsToRestaurant(d.categoryId, ctx.restaurant.id))) {
    return actionError('Choose a valid category.');
  }

  const existingRows = await db
    .select()
    .from(menuItems)
    .where(
      and(
        eq(menuItems.id, id),
        eq(menuItems.restaurantId, ctx.restaurant.id),
        isNull(menuItems.deletedAt)
      )
    )
    .limit(1);
  const existing = existingRows[0];
  if (!existing) return actionError('Item not found.');

  const displayOrder =
    existing.categoryId === d.categoryId
      ? existing.displayOrder
      : await nextItemOrder(d.categoryId, ctx.restaurant.id);

  await db
    .update(menuItems)
    .set({
      categoryId: d.categoryId,
      name: d.name,
      description: d.description || null,
      price: d.price.toFixed(2),
      imageUrl: d.imageUrl || null,
      isAvailable: checked(formData, 'isAvailable'),
      isVegetarian: checked(formData, 'isVegetarian'),
      isVegan: checked(formData, 'isVegan'),
      isGlutenFree: checked(formData, 'isGlutenFree'),
      spiceLevel: d.spiceLevel,
      calories: d.calories ?? null,
      allergens: parseAllergens(d.allergens),
      displayOrder,
      updatedAt: new Date(),
    })
    .where(and(eq(menuItems.id, id), eq(menuItems.restaurantId, ctx.restaurant.id)));

  await logActivity(ctx.restaurant.id, ctx.user.id, 'UPDATE_MENU_ITEM', undefined, {
    itemId: id,
    name: d.name,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Item updated.');
}

export async function deleteMenuItem(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid item.');

  const deleted = await db
    .update(menuItems)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(menuItems.id, id),
        eq(menuItems.restaurantId, ctx.restaurant.id),
        isNull(menuItems.deletedAt)
      )
    )
    .returning({ name: menuItems.name });

  if (deleted.length === 0) return actionError('Item not found.');

  await logActivity(ctx.restaurant.id, ctx.user.id, 'DELETE_MENU_ITEM', undefined, {
    itemId: id,
    name: deleted[0].name,
  });
  revalidateMenu(ctx.restaurant.slug);
  return actionOk(`"${deleted[0].name}" was removed from the menu.`);
}

export async function setMenuItemAvailability(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  const available = checked(formData, 'available');
  if (!Number.isInteger(id) || id <= 0) return actionError('Invalid item.');

  const updated = await db
    .update(menuItems)
    .set({ isAvailable: available, updatedAt: new Date() })
    .where(
      and(
        eq(menuItems.id, id),
        eq(menuItems.restaurantId, ctx.restaurant.id),
        isNull(menuItems.deletedAt)
      )
    )
    .returning({ name: menuItems.name });

  if (updated.length === 0) return actionError('Item not found.');

  await logActivity(
    ctx.restaurant.id,
    ctx.user.id,
    available ? 'MARK_ITEM_AVAILABLE' : 'MARK_ITEM_UNAVAILABLE',
    undefined,
    { itemId: id }
  );
  revalidateMenu(ctx.restaurant.slug);
  return actionOk(available ? 'Item is available again.' : 'Item marked unavailable.');
}

export async function moveMenuItem(formData: FormData): Promise<ActionResult> {
  const ctx = await getActionWorkspace('edit');
  if (!ctx.ok) return actionError(ctx.error);

  const id = Number(formData.get('id'));
  const direction = formData.get('direction') === 'up' ? 'up' : 'down';
  if (!Number.isInteger(id)) return actionError('Invalid item.');

  const itemRows = await db
    .select()
    .from(menuItems)
    .where(
      and(
        eq(menuItems.id, id),
        eq(menuItems.restaurantId, ctx.restaurant.id),
        isNull(menuItems.deletedAt)
      )
    )
    .limit(1);
  const item = itemRows[0];
  if (!item) return actionError('Item not found.');

  const list = await db
    .select({ id: menuItems.id })
    .from(menuItems)
    .where(
      and(
        eq(menuItems.categoryId, item.categoryId),
        eq(menuItems.restaurantId, ctx.restaurant.id),
        isNull(menuItems.deletedAt)
      )
    )
    .orderBy(asc(menuItems.displayOrder), asc(menuItems.id));

  const index = list.findIndex((i) => i.id === id);
  if (index === -1) return actionError('Item not found.');
  const swapWith = direction === 'up' ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= list.length) {
    return actionOk('Already at the edge.');
  }

  const reordered = [...list];
  [reordered[index], reordered[swapWith]] = [reordered[swapWith], reordered[index]];

  const now = new Date();
  await db.transaction(async (tx) => {
    for (let i = 0; i < reordered.length; i++) {
      await tx
        .update(menuItems)
        .set({ displayOrder: i + 1, updatedAt: now })
        .where(eq(menuItems.id, reordered[i].id));
    }
  });

  revalidateMenu(ctx.restaurant.slug);
  return actionOk('Item order updated.');
}
