'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  Globe,
  Leaf,
  MapPin,
  Phone,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { LogoMark } from '@/components/menuquo/logo';
import { formatINR } from '@/lib/utils';

export type PublicMenuItem = {
  id: number;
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

export type PublicMenuCategory = {
  id: number;
  name: string;
  description: string | null;
  items: PublicMenuItem[];
};

export type PublicRestaurant = {
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
};

function emojiFor(categoryName: string, itemName: string) {
  const text = `${categoryName} ${itemName}`.toLowerCase();
  if (/(drink|beverage|lassi|chai|coffee|juice|soda|shake)/.test(text)) return '🥤';
  if (/(dessert|sweet|gulab|kulfi|ice cream|cake|jamun)/.test(text)) return '🍮';
  if (/(bread|naan|roti|paratha|kulcha)/.test(text)) return '🫓';
  if (/(rice|biryani|pulao|jeera)/.test(text)) return '🍚';
  if (/(starter|appetizer|tikka|kebab|samosa|pakora|soup)/.test(text)) return '🥟';
  if (/(salad|raita)/.test(text)) return '🥗';
  return '🍛';
}

function VegMark({ veg }: { veg: boolean }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-vegetarian'}
      className={`inline-flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border bg-white ${
        veg ? 'border-sage' : 'border-red-600'
      }`}
    >
      {veg ? (
        <span className="block size-1.5 rounded-full bg-sage" />
      ) : (
        <span className="block size-0 border-x-[3px] border-b-[5px] border-x-transparent border-b-red-600" />
      )}
    </span>
  );
}

function ItemImage({ src, emoji, alt }: { src: string | null; emoji: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span aria-hidden="true" className="text-2xl">
      {emoji}
    </span>
  );
}

export function PublicMenu({
  restaurant,
  categories,
  table,
}: {
  restaurant: PublicRestaurant;
  categories: PublicMenuCategory[];
  table: string | null;
}) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | number>('all');
  const [coverBroken, setCoverBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  const categoryNameById = useMemo(() => {
    const map = new Map<number, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleCategories = useMemo(() => {
    return categories
      .filter((category) => activeCategory === 'all' || category.id === activeCategory)
      .map((category) => {
        const items = category.items.filter((item) => {
          if (!normalizedQuery) return true;
          const haystack = `${item.name} ${item.description ?? ''} ${category.name}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { ...category, items };
      })
      .filter((category) => category.items.length > 0);
  }, [categories, activeCategory, normalizedQuery]);

  const visibleItemCount = visibleCategories.reduce((total, c) => total + c.items.length, 0);
  const totalItems = categories.reduce((total, c) => total + c.items.length, 0);

  const locationLine = [restaurant.address, restaurant.city, restaurant.state, restaurant.postalCode]
    .filter(Boolean)
    .join(', ');

  const hasCover = Boolean(restaurant.coverImageUrl) && !coverBroken;

  return (
    <div className="min-h-[100dvh] bg-[hsl(32_45%_98%)] text-stone-900">
      {/* Hero */}
      <header className="relative h-60 overflow-hidden sm:h-80">
        {hasCover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={restaurant.coverImageUrl!}
            alt={`${restaurant.name} cover`}
            className="absolute inset-0 size-full object-cover"
            onError={() => setCoverBroken(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,hsl(22_70%_32%),hsl(25_80%_46%)_52%,hsl(36_75%_58%))]">
            <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_15%_25%,white_0,transparent_26%),radial-gradient(circle_at_85%_70%,white_0,transparent_22%),radial-gradient(circle_at_55%_10%,white_0,transparent_18%)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/25 to-black/30" />

        <div className="relative mx-auto flex h-full max-w-3xl flex-col justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-black/25 py-1 pl-1 pr-2.5 text-white backdrop-blur-sm transition-colors hover:bg-black/35"
              aria-label="MENQUO home"
            >
              <LogoMark className="size-6 rounded-lg" />
              <span className="font-display text-[11px] font-extrabold tracking-[0.14em]">
                MENQUO
              </span>
            </Link>
            {table && (
              <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                Table {table}
              </span>
            )}
          </div>
          <p className="pb-10 text-[11px] font-medium uppercase tracking-[0.2em] text-white/75">
            Digital menu
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-10 max-w-3xl px-4 pb-14 sm:px-6">
        {/* Restaurant intro card */}
        <section className="rounded-3xl border border-warm-border bg-white p-5 shadow-[0_18px_45px_-28px_rgb(43_26_18_/_0.4)] sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-primary font-display text-2xl font-extrabold text-primary-foreground shadow-[0_8px_20px_-8px_hsl(25_75%_42%_/_0.6)] sm:size-[72px]">
              {restaurant.logoUrl && !logoBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={restaurant.logoUrl}
                  alt={`${restaurant.name} logo`}
                  className="size-full object-cover"
                  onError={() => setLogoBroken(true)}
                />
              ) : (
                restaurant.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-[1.7rem]">
                  {restaurant.name}
                </h1>
                {table && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                    Table {table}
                  </span>
                )}
              </div>
              {restaurant.description && (
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {restaurant.description}
                </p>
              )}
            </div>
          </div>

          {(locationLine || restaurant.phone || restaurant.website) && (
            <div className="mt-4 flex flex-col gap-2 border-t border-warm-border/70 pt-4 text-xs text-stone-500 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
              {locationLine && (
                <span className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>{locationLine}</span>
                </span>
              )}
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-1.5 hover:text-primary"
                >
                  <Phone className="size-3.5 shrink-0 text-primary" />
                  {restaurant.phone}
                </a>
              )}
              {restaurant.website && (
                <a
                  href={restaurant.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 hover:text-primary"
                >
                  <Globe className="size-3.5 shrink-0 text-primary" />
                  {restaurant.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </a>
              )}
            </div>
          )}
        </section>

        {/* Search + categories */}
        {totalItems > 0 && (
          <div className="sticky top-0 z-20 -mx-4 mt-4 border-b border-warm-border/60 bg-[hsl(32_45%_98%)]/95 px-4 pb-3 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${restaurant.name}’s menu…`}
                aria-label="Search the menu"
                className="h-11 w-full rounded-full border border-warm-border bg-white pl-10 pr-10 text-sm text-stone-900 shadow-[0_1px_2px_rgb(43_26_18_/_0.04)] outline-none transition-shadow placeholder:text-stone-400 focus:border-primary/40 focus:ring-4 focus:ring-primary/10 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <div className="scrollbar-thin -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeCategory === 'all'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'border border-warm-border bg-white text-stone-600 hover:border-primary/30 hover:text-primary'
                }`}
              >
                All ({totalItems})
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeCategory === category.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'border border-warm-border bg-white text-stone-600 hover:border-primary/30 hover:text-primary'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Menu sections */}
        <div className="mt-5 space-y-7">
          {totalItems === 0 ? (
            <div className="rounded-3xl border border-dashed border-warm-border bg-white px-6 py-14 text-center">
              <UtensilsCrossed className="mx-auto size-8 text-stone-300" />
              <h2 className="mt-3 font-display text-lg font-bold text-stone-900">
                The menu is being prepared
              </h2>
              <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
                {restaurant.name} hasn’t published dishes yet. Please check back in a little while.
              </p>
            </div>
          ) : visibleItemCount === 0 ? (
            <div className="rounded-3xl border border-dashed border-warm-border bg-white px-6 py-12 text-center">
              <Search className="mx-auto size-7 text-stone-300" />
              <h2 className="mt-3 font-display text-base font-bold text-stone-900">
                No dishes match “{query.trim()}”
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Try a different search or browse all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {normalizedQuery && (
                <p className="-mb-2 text-xs text-stone-500">
                  {visibleItemCount} dish{visibleItemCount === 1 ? '' : 'es'} matching “{query.trim()}”
                </p>
              )}
              {visibleCategories.map((category) => (
                <section key={category.id} aria-labelledby={`category-${category.id}`}>
                  <div className="mb-3 flex items-end justify-between gap-3 px-1">
                    <div>
                      <h2
                        id={`category-${category.id}`}
                        className="font-display text-xl font-extrabold tracking-tight text-stone-900"
                      >
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-stone-500 ring-1 ring-warm-border">
                      {category.items.length} item{category.items.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-3xl border border-warm-border bg-white shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]">
                    <ul className="divide-y divide-warm-border/70">
                      {category.items.map((item) => (
                        <li
                          key={item.id}
                          className={`group flex items-start gap-3.5 p-3.5 sm:gap-4 sm:p-4 ${
                            item.isAvailable ? '' : 'bg-stone-50/70'
                          }`}
                        >
                          <div
                            className={`relative flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-warm-border bg-[hsl(30_45%_94%)] sm:size-[88px] ${
                              item.isAvailable ? '' : 'opacity-60 grayscale'
                            }`}
                          >
                            <ItemImage
                              src={item.imageUrl}
                              emoji={emojiFor(category.name, item.name)}
                              alt={item.name}
                            />
                            {!item.isAvailable && (
                              <span className="absolute inset-x-0 bottom-0 bg-stone-900/80 py-1 text-center text-[9px] font-bold uppercase tracking-wider text-white">
                                Sold out
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <VegMark veg={item.isVegetarian} />
                                  <h3
                                    className={`text-[15px] font-semibold leading-snug ${
                                      item.isAvailable
                                        ? 'text-stone-900'
                                        : 'text-stone-500 line-through decoration-stone-300'
                                    }`}
                                  >
                                    {item.name}
                                  </h3>
                                </div>
                              </div>
                              <p
                                className={`shrink-0 font-display text-[15px] font-extrabold ${
                                  item.isAvailable ? 'text-stone-900' : 'text-stone-400'
                                }`}
                              >
                                {formatINR(item.price)}
                              </p>
                            </div>

                            {item.description && (
                              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-500 sm:line-clamp-3">
                                {item.description}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {item.isVegan && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold text-sage">
                                  <Leaf className="size-2.5" />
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
                                  className="inline-flex items-center gap-0.5 rounded-full bg-red-50 px-1.5 py-0.5 text-red-500"
                                  title={`Spice level ${item.spiceLevel} of 5`}
                                >
                                  {Array.from({ length: item.spiceLevel ?? 0 }).map((_, index) => (
                                    <Flame key={index} className="size-2.5 fill-current" />
                                  ))}
                                </span>
                              )}
                              {item.calories != null && (
                                <span className="text-[10px] text-stone-400">
                                  {item.calories} kcal
                                </span>
                              )}
                            </div>
                            {item.allergens.length > 0 && (
                              <p className="mt-1.5 text-[10px] leading-relaxed text-stone-400">
                                Contains: {item.allergens.join(', ')}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 flex flex-col items-center gap-2 border-t border-warm-border pt-8 text-center">
          <div className="flex items-center gap-2 text-stone-400">
            <LogoMark className="size-6 rounded-lg opacity-80" />
            <span className="font-display text-[11px] font-extrabold tracking-[0.18em] text-stone-500">
              POWERED BY MENQUO
            </span>
          </div>
          <p className="text-[11px] text-stone-400">
            Prices in Indian Rupees (₹) · Menu updated live by {restaurant.name}
          </p>
          <Link
            href="/"
            className="mt-1 text-[11px] font-medium text-primary/80 underline-offset-4 hover:underline"
          >
            Get a digital menu like this for your restaurant
          </Link>
        </footer>
      </main>
    </div>
  );
}
