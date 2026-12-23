'use client';

import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Flame,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/menuquo/page-header';
import { useAction } from '@/hooks/use-action';
import {
  createCategory,
  createMenuItem,
  deleteCategory,
  deleteMenuItem,
  moveCategory,
  moveMenuItem,
  setMenuItemAvailability,
  updateCategory,
  updateMenuItem,
} from '@/lib/actions/menu';
import { formatINR } from '@/lib/utils';

export type MenuCategoryDTO = {
  id: number;
  name: string;
  description: string | null;
  displayOrder: number;
};

export type MenuItemDTO = {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  spiceLevel: number | null;
  calories: number | null;
  allergens: string[];
};

type ItemFormState = {
  name: string;
  categoryId: string;
  description: string;
  price: string;
  imageUrl: string;
  spiceLevel: string;
  calories: string;
  allergens: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
};

function emptyItemForm(categoryId: string): ItemFormState {
  return {
    name: '',
    categoryId,
    description: '',
    price: '',
    imageUrl: '',
    spiceLevel: '0',
    calories: '',
    allergens: '',
    isAvailable: true,
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
  };
}

function priceInput(value: string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  return String(Math.round(n * 100) / 100);
}

function VegMark({ veg }: { veg: boolean }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
        veg ? 'border-sage' : 'border-red-600'
      }`}
    >
      <span
        className={`block rounded-full ${
          veg ? 'size-1.5 bg-sage' : 'size-0 border-x-[3px] border-b-[5px] border-x-transparent border-b-red-600'
        }`}
      />
    </span>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
  danger,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex size-8 items-center justify-center rounded-lg border border-warm-border bg-white text-stone-500 transition-colors hover:bg-stone-50 disabled:opacity-40 ${
        danger ? 'hover:border-red-200 hover:bg-red-50 hover:text-red-600' : 'hover:text-stone-900'
      }`}
    >
      {children}
    </button>
  );
}

export function MenuManager({
  categories,
  items,
  canEdit,
}: {
  categories: MenuCategoryDTO[];
  items: MenuItemDTO[];
  canEdit: boolean;
}) {
  const { run, pending } = useAction();

  const [catOpen, setCatOpen] = useState(false);
  const [catEditing, setCatEditing] = useState<MenuCategoryDTO | null>(null);
  const [catForm, setCatForm] = useState({ name: '', description: '' });

  const [itemOpen, setItemOpen] = useState(false);
  const [itemEditing, setItemEditing] = useState<MenuItemDTO | null>(null);
  const [itemForm, setItemForm] = useState<ItemFormState>(() =>
    emptyItemForm(categories[0] ? String(categories[0].id) : '')
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const itemsByCategory = new Map<number, MenuItemDTO[]>();
  for (const item of items) {
    const list = itemsByCategory.get(item.categoryId) ?? [];
    list.push(item);
    itemsByCategory.set(item.categoryId, list);
  }

  function openNewCategory() {
    setCatEditing(null);
    setCatForm({ name: '', description: '' });
    setCatOpen(true);
  }

  function openEditCategory(category: MenuCategoryDTO) {
    setCatEditing(category);
    setCatForm({ name: category.name, description: category.description ?? '' });
    setCatOpen(true);
  }

  async function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('name', catForm.name);
    fd.set('description', catForm.description);
    if (catEditing) fd.set('id', String(catEditing.id));
    const result = catEditing
      ? await run(updateCategory, fd, { successMessage: 'Category updated.' })
      : await run(createCategory, fd, { successMessage: 'Category added.' });
    if (result.ok) setCatOpen(false);
  }

  function openNewItem(categoryId?: number) {
    const targetId = categoryId ?? categories[0]?.id;
    if (!targetId) return;
    setItemEditing(null);
    setItemForm(emptyItemForm(String(targetId)));
    setItemOpen(true);
  }

  function openEditItem(item: MenuItemDTO) {
    setItemEditing(item);
    setItemForm({
      name: item.name,
      categoryId: String(item.categoryId),
      description: item.description ?? '',
      price: priceInput(item.price),
      imageUrl: item.imageUrl ?? '',
      spiceLevel: String(item.spiceLevel ?? 0),
      calories: item.calories != null ? String(item.calories) : '',
      allergens: item.allergens.join(', '),
      isAvailable: item.isAvailable,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan,
      isGlutenFree: item.isGlutenFree,
    });
    setItemOpen(true);
  }

  async function submitItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('name', itemForm.name);
    fd.set('categoryId', itemForm.categoryId);
    fd.set('description', itemForm.description);
    fd.set('price', itemForm.price);
    fd.set('imageUrl', itemForm.imageUrl);
    fd.set('spiceLevel', itemForm.spiceLevel);
    fd.set('calories', itemForm.calories);
    fd.set('allergens', itemForm.allergens);
    if (itemForm.isAvailable) fd.set('isAvailable', 'on');
    if (itemForm.isVegetarian) fd.set('isVegetarian', 'on');
    if (itemForm.isVegan) fd.set('isVegan', 'on');
    if (itemForm.isGlutenFree) fd.set('isGlutenFree', 'on');
    if (itemEditing) fd.set('id', String(itemEditing.id));

    const result = itemEditing
      ? await run(updateMenuItem, fd, { successMessage: 'Menu item updated.' })
      : await run(createMenuItem, fd, { successMessage: 'Menu item added.' });
    if (result.ok) setItemOpen(false);
  }

  async function toggleAvailability(item: MenuItemDTO, available: boolean) {
    const fd = new FormData();
    fd.set('id', String(item.id));
    if (available) fd.set('available', 'true');
    setBusyId(`avail-${item.id}`);
    await run(setMenuItemAvailability, fd, {
      successMessage: available ? `“${item.name}” is available again.` : `“${item.name}” marked sold out.`,
    });
    setBusyId(null);
  }

  async function handleDeleteItem(item: MenuItemDTO) {
    if (!window.confirm(`Remove “${item.name}” from the menu?`)) return;
    const fd = new FormData();
    fd.set('id', String(item.id));
    await run(deleteMenuItem, fd, { successMessage: `“${item.name}” was removed.` });
  }

  async function handleDeleteCategory(category: MenuCategoryDTO, count: number) {
    if (
      !window.confirm(
        count > 0
          ? `Delete “${category.name}” and its ${count} item${count === 1 ? '' : 's'}? This cannot be undone.`
          : `Delete the “${category.name}” category?`
      )
    )
      return;
    const fd = new FormData();
    fd.set('id', String(category.id));
    await run(deleteCategory, fd, {
      successMessage: `“${category.name}” was removed.`,
    });
  }

  async function moveCategoryBy(category: MenuCategoryDTO, direction: 'up' | 'down') {
    const fd = new FormData();
    fd.set('id', String(category.id));
    fd.set('direction', direction);
    await run(moveCategory, fd, { successMessage: null });
  }

  async function moveItemBy(item: MenuItemDTO, direction: 'up' | 'down') {
    const fd = new FormData();
    fd.set('id', String(item.id));
    fd.set('direction', direction);
    await run(moveMenuItem, fd, { successMessage: null });
  }

  return (
    <div>
      {canEdit && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
          <div>
            <p className="text-sm font-semibold text-stone-900">
              {categories.length} categor{categories.length === 1 ? 'y' : 'ies'} · {items.length}{' '}
              item{items.length === 1 ? '' : 's'}
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              Edits appear on your public menu immediately. Printed QR codes never need changing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full bg-white"
              onClick={openNewCategory}
              disabled={pending}
            >
              <Plus className="size-3.5" />
              Add category
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-full"
              onClick={() => openNewItem()}
              disabled={pending || categories.length === 0}
            >
              <Plus className="size-3.5" />
              Add item
            </Button>
          </div>
        </div>
      )}

      {categories.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="size-5" />}
          title="Your menu is empty"
          description={
            canEdit
              ? 'Start by adding a category like “Starters” or “Main Course”, then add your dishes.'
              : 'The restaurant owner hasn’t added any menu categories yet.'
          }
          action={
            canEdit ? (
              <Button type="button" className="rounded-full" onClick={openNewCategory}>
                <Plus className="size-4" />
                Add your first category
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-5">
          {categories.map((category, catIndex) => {
            const categoryItems = itemsByCategory.get(category.id) ?? [];
            return (
              <section
                key={category.id}
                className="overflow-hidden rounded-2xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]"
              >
                <div className="flex flex-col gap-3 border-b border-warm-border bg-[hsl(30_40%_98.5%)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold text-stone-900">
                        {category.name}
                      </h2>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-stone-500 ring-1 ring-warm-border">
                        {categoryItems.length} item{categoryItems.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    {category.description && (
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        {category.description}
                      </p>
                    )}
                  </div>

                  {canEdit && (
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <IconButton
                        label="Move category up"
                        onClick={() => moveCategoryBy(category, 'up')}
                        disabled={pending || catIndex === 0}
                      >
                        <ArrowUp className="size-4" />
                      </IconButton>
                      <IconButton
                        label="Move category down"
                        onClick={() => moveCategoryBy(category, 'down')}
                        disabled={pending || catIndex === categories.length - 1}
                      >
                        <ArrowDown className="size-4" />
                      </IconButton>
                      <IconButton label="Edit category" onClick={() => openEditCategory(category)}>
                        <Pencil className="size-3.5" />
                      </IconButton>
                      <IconButton
                        label="Delete category"
                        danger
                        onClick={() => handleDeleteCategory(category, categoryItems.length)}
                      >
                        <Trash2 className="size-3.5" />
                      </IconButton>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="ml-1 rounded-full bg-white"
                        onClick={() => openNewItem(category.id)}
                      >
                        <Plus className="size-3.5" />
                        Add item
                      </Button>
                    </div>
                  )}
                </div>

                {categoryItems.length === 0 ? (
                  <div className="px-5 py-8 text-center text-sm text-stone-500">
                    No items in this category yet.
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openNewItem(category.id)}
                        className="ml-1 font-semibold text-primary hover:underline"
                      >
                        Add the first one
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="divide-y divide-warm-border/70">
                    {categoryItems.map((item, itemIndex) => (
                      <li key={item.id} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-warm-border bg-[hsl(30_45%_95%)] text-lg">
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt=""
                              className="size-full object-cover"
                              onError={(event) => {
                                event.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <span aria-hidden="true">🍽️</span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <VegMark veg={item.isVegetarian} />
                            <p
                              className={`text-sm font-semibold ${
                                item.isAvailable ? 'text-stone-900' : 'text-stone-400 line-through'
                              }`}
                            >
                              {item.name}
                            </p>
                            {item.isVegan && (
                              <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-sage">
                                Vegan
                              </span>
                            )}
                            {item.isGlutenFree && (
                              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                Gluten-free
                              </span>
                            )}
                            {(item.spiceLevel ?? 0) > 0 && (
                              <span
                                className="inline-flex items-center gap-0.5 text-red-500"
                                title={`Spice level ${item.spiceLevel}/5`}
                              >
                                {Array.from({ length: item.spiceLevel ?? 0 }).map((_, i) => (
                                  <Flame key={i} className="size-3 fill-current" />
                                ))}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-500">
                              {item.description}
                            </p>
                          )}
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                            <span className="font-bold text-stone-900">
                              {formatINR(item.price)}
                            </span>
                            {item.calories != null && (
                              <span className="text-stone-400">{item.calories} kcal</span>
                            )}
                            {item.allergens.length > 0 && (
                              <span className="text-stone-400">
                                Contains: {item.allergens.join(', ')}
                              </span>
                            )}
                            {!item.isAvailable && (
                              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 ring-1 ring-red-200">
                                Sold out
                              </span>
                            )}
                          </div>
                        </div>

                        {canEdit && (
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <div className="flex items-center gap-2">
                              <span className="hidden text-[11px] font-medium text-stone-500 sm:inline">
                                {item.isAvailable ? 'Available' : 'Sold out'}
                              </span>
                              <Switch
                                checked={item.isAvailable}
                                disabled={pending && busyId === `avail-${item.id}`}
                                onCheckedChange={(checked) => toggleAvailability(item, checked)}
                                aria-label={`Toggle availability for ${item.name}`}
                              />
                            </div>
                            <div className="flex items-center gap-1">
                              <IconButton
                                label="Move item up"
                                onClick={() => moveItemBy(item, 'up')}
                                disabled={pending || itemIndex === 0}
                              >
                                <ArrowUp className="size-3.5" />
                              </IconButton>
                              <IconButton
                                label="Move item down"
                                onClick={() => moveItemBy(item, 'down')}
                                disabled={pending || itemIndex === categoryItems.length - 1}
                              >
                                <ArrowDown className="size-3.5" />
                              </IconButton>
                              <IconButton label="Edit item" onClick={() => openEditItem(item)}>
                                <Pencil className="size-3.5" />
                              </IconButton>
                              <IconButton
                                label="Delete item"
                                danger
                                onClick={() => handleDeleteItem(item)}
                              >
                                <Trash2 className="size-3.5" />
                              </IconButton>
                            </div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {!canEdit && categories.length > 0 && (
        <p className="mt-4 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3 text-xs text-stone-500">
          You have view-only access. Ask the restaurant owner if you need to make changes.
        </p>
      )}

      {/* Category dialog */}
      <Dialog open={catOpen} onOpenChange={setCatOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {catEditing ? 'Edit category' : 'Add a category'}
            </DialogTitle>
            <DialogDescription>
              Categories group your dishes on the public menu, e.g. Starters, Main Course or
              Beverages.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitCategory} className="space-y-4">
            <div>
              <Label htmlFor="category-name" className="mb-1.5 block">
                Category name
              </Label>
              <Input
                id="category-name"
                value={catForm.name}
                onChange={(event) =>
                  setCatForm((prev) => ({ ...prev, name: event.target.value }))
                }
                placeholder="e.g. Chef’s Specials"
                required
                maxLength={100}
                autoFocus
              />
            </div>
            <div>
              <Label htmlFor="category-description" className="mb-1.5 block">
                Short description <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Textarea
                id="category-description"
                value={catForm.description}
                onChange={(event) =>
                  setCatForm((prev) => ({ ...prev, description: event.target.value }))
                }
                placeholder="A line shown under the category heading"
                maxLength={500}
                rows={3}
              />
            </div>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setCatOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-full" disabled={pending}>
                {pending ? 'Saving…' : catEditing ? 'Save changes' : 'Add category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Item dialog */}
      <Dialog open={itemOpen} onOpenChange={setItemOpen}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {itemEditing ? 'Edit menu item' : 'Add a menu item'}
            </DialogTitle>
            <DialogDescription>
              Add the dish details guests will see on your public menu.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitItem} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
              <div>
                <Label htmlFor="item-name" className="mb-1.5 block">
                  Item name
                </Label>
                <Input
                  id="item-name"
                  value={itemForm.name}
                  onChange={(event) =>
                    setItemForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="e.g. Paneer Tikka"
                  required
                  maxLength={150}
                  autoFocus
                />
              </div>
              <div>
                <Label htmlFor="item-category" className="mb-1.5 block">
                  Category
                </Label>
                <select
                  id="item-category"
                  value={itemForm.categoryId}
                  onChange={(event) =>
                    setItemForm((prev) => ({ ...prev, categoryId: event.target.value }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  required
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="item-description" className="mb-1.5 block">
                Description <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Textarea
                id="item-description"
                value={itemForm.description}
                onChange={(event) =>
                  setItemForm((prev) => ({ ...prev, description: event.target.value }))
                }
                placeholder="Ingredients, preparation, portion size…"
                maxLength={1000}
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="item-price" className="mb-1.5 block">
                  Price (₹)
                </Label>
                <Input
                  id="item-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="1000000"
                  step="0.01"
                  value={itemForm.price}
                  onChange={(event) =>
                    setItemForm((prev) => ({ ...prev, price: event.target.value }))
                  }
                  placeholder="280"
                  required
                />
              </div>
              <div>
                <Label htmlFor="item-spice" className="mb-1.5 block">
                  Spice level
                </Label>
                <select
                  id="item-spice"
                  value={itemForm.spiceLevel}
                  onChange={(event) =>
                    setItemForm((prev) => ({ ...prev, spiceLevel: event.target.value }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="0">Not spicy</option>
                  <option value="1">1 · Mild</option>
                  <option value="2">2 · Medium</option>
                  <option value="3">3 · Spicy</option>
                  <option value="4">4 · Very spicy</option>
                  <option value="5">5 · Fiery</option>
                </select>
              </div>
              <div>
                <Label htmlFor="item-calories" className="mb-1.5 block">
                  Calories <span className="font-normal text-stone-400">(optional)</span>
                </Label>
                <Input
                  id="item-calories"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="10000"
                  step="1"
                  value={itemForm.calories}
                  onChange={(event) =>
                    setItemForm((prev) => ({ ...prev, calories: event.target.value }))
                  }
                  placeholder="kcal"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="item-image" className="mb-1.5 block">
                Image URL <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Input
                id="item-image"
                type="url"
                value={itemForm.imageUrl}
                onChange={(event) =>
                  setItemForm((prev) => ({ ...prev, imageUrl: event.target.value }))
                }
                placeholder="https://images.example.com/dish.jpg"
              />
              <p className="mt-1.5 text-xs text-stone-500">
                Paste a public https image link. Leave blank to use a simple placeholder tile.
              </p>
            </div>

            <div>
              <Label htmlFor="item-allergens" className="mb-1.5 block">
                Allergens <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Input
                id="item-allergens"
                value={itemForm.allergens}
                onChange={(event) =>
                  setItemForm((prev) => ({ ...prev, allergens: event.target.value }))
                }
                placeholder="Dairy, Nuts (comma separated)"
                maxLength={300}
              />
            </div>

            <fieldset className="rounded-xl border border-warm-border bg-[hsl(30_40%_98.5%)] p-4">
              <legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                Dietary &amp; availability
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ['isVegetarian', 'Vegetarian', 'No meat, fish or egg'],
                    ['isVegan', 'Vegan', 'No dairy or animal products'],
                    ['isGlutenFree', 'Gluten-free', 'No gluten ingredients'],
                    ['isAvailable', 'Available today', 'Guests can see it as orderable'],
                  ] as const
                ).map(([key, label, hint]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-white p-3 ring-1 ring-warm-border transition-colors hover:ring-primary/30"
                  >
                    <input
                      type="checkbox"
                      checked={itemForm[key]}
                      onChange={(event) =>
                        setItemForm((prev) => ({ ...prev, [key]: event.target.checked }))
                      }
                      className="mt-0.5 size-4 accent-[hsl(25_75%_42%)]"
                    />
                    <span>
                      <span className="block text-sm font-medium text-stone-800">{label}</span>
                      <span className="block text-xs text-stone-500">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setItemOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-full" disabled={pending}>
                {pending ? 'Saving…' : itemEditing ? 'Save changes' : 'Add item to menu'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
