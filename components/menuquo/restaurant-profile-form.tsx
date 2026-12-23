'use client';

import { useState, type FormEvent } from 'react';
import { Globe, Image as ImageIcon, Link2, Save, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAction } from '@/hooks/use-action';
import { updateRestaurantProfile } from '@/lib/actions/restaurant';

export type RestaurantProfileValues = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
};

export function RestaurantProfileForm({
  restaurant,
  baseUrl,
}: {
  restaurant: RestaurantProfileValues;
  baseUrl: string;
}) {
  const { run, pending } = useAction();
  const [slug, setSlug] = useState(restaurant.slug);
  const [coverImageUrl, setCoverImageUrl] = useState(restaurant.coverImageUrl ?? '');
  const [logoUrl, setLogoUrl] = useState(restaurant.logoUrl ?? '');
  const [coverBroken, setCoverBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = await run(updateRestaurantProfile, formData, {
      successMessage: 'Restaurant profile saved.',
    });
    if (result.ok) {
      const saved = result.data as { slug?: string } | undefined;
      if (saved?.slug) setSlug(saved.slug);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Public link */}
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <Link2 className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Public menu link</h2>
        </div>
        <p className="mt-1 text-sm text-stone-500">
          This is the address guests see. Printed QR codes use a stable redirect, so changing
          your link won’t break them.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-[1.2fr_1fr]">
          <div>
            <Label htmlFor="slug" className="mb-1.5 block">
              Menu link
            </Label>
            <div className="flex items-center overflow-hidden rounded-md border border-input bg-white shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
              <span className="hidden shrink-0 border-r border-warm-border bg-[hsl(30_40%_98%)] px-3 py-2 text-xs text-stone-500 sm:block">
                {baseUrl.replace(/^https?:\/\//, '')}/r/
              </span>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="your-restaurant-name"
                required
                maxLength={80}
                pattern="[a-zA-Z0-9\-]+"
                title="Use letters, numbers and dashes only"
                className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-stone-500">
              Preview:{' '}
              <span className="break-all font-mono text-[11px] text-stone-600">
                {baseUrl}/r/{slug || 'your-restaurant'}
              </span>
            </p>
          </div>
          <div>
            <Label htmlFor="name" className="mb-1.5 block">
              Restaurant name
            </Label>
            <Input
              id="name"
              name="name"
              defaultValue={restaurant.name}
              placeholder="e.g. Spice Garden"
              required
              minLength={2}
              maxLength={150}
            />
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="description" className="mb-1.5 block">
            Description <span className="font-normal text-stone-400">(optional)</span>
          </Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={restaurant.description ?? ''}
            placeholder="Tell guests what makes your restaurant special — cuisine, style, history…"
            rows={4}
            maxLength={2000}
          />
          <p className="mt-1.5 text-xs text-stone-500">
            Shown at the top of your public menu.
          </p>
        </div>
      </section>

      {/* Images */}
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <ImageIcon className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-900">Photos &amp; logo</h2>
        </div>
        <p className="mt-1 text-sm text-stone-500">
          Paste public image links. They appear on your public menu page.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <Label htmlFor="coverImageUrl" className="mb-1.5 block">
              Cover image URL
            </Label>
            <Input
              id="coverImageUrl"
              name="coverImageUrl"
              type="url"
              value={coverImageUrl}
              onChange={(event) => {
                setCoverImageUrl(event.target.value);
                setCoverBroken(false);
              }}
              placeholder="https://images.example.com/restaurant-cover.jpg"
            />
            <div className="mt-2 flex h-28 items-center justify-center overflow-hidden rounded-xl border border-dashed border-warm-border bg-[hsl(30_45%_96%)]">
              {coverImageUrl && !coverBroken ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="size-full object-cover"
                  onError={() => setCoverBroken(true)}
                />
              ) : (
                <p className="px-3 text-center text-xs text-stone-400">
                  {coverBroken ? 'Could not load that image URL' : 'Wide cover image preview (16:9 works best)'}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="logoUrl" className="mb-1.5 block">
              Logo URL <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <Input
              id="logoUrl"
              name="logoUrl"
              type="url"
              value={logoUrl}
              onChange={(event) => {
                setLogoUrl(event.target.value);
                setLogoBroken(false);
              }}
              placeholder="https://images.example.com/logo.png"
            />
            <div className="mt-2 flex h-28 items-center gap-4 rounded-xl border border-dashed border-warm-border bg-[hsl(30_45%_96%)] px-4">
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-primary text-2xl font-extrabold text-primary-foreground shadow-md">
                {logoUrl && !logoBroken ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt="Logo preview"
                    className="size-full object-cover"
                    onError={() => setLogoBroken(true)}
                  />
                ) : (
                  restaurant.name.slice(0, 1).toUpperCase()
                )}
              </span>
              <p className="text-xs leading-relaxed text-stone-500">
                A square logo works best. If you leave it blank, MENQUO uses your restaurant’s
                initial in your brand colour.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & address */}
      <section className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <Store className="size-4.5 text-primary" />
          <h2 className="font-display text-base font-bold text-stone-950">Contact &amp; location</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone" className="mb-1.5 block">
              Phone
            </Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={restaurant.phone ?? ''}
              placeholder="+91 80 1234 5678"
              maxLength={30}
            />
          </div>
          <div>
            <Label htmlFor="email" className="mb-1.5 block">
              Public email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={restaurant.email ?? ''}
              placeholder="hello@restaurant.in"
              maxLength={255}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="website" className="mb-1.5 block">
              Website <span className="font-normal text-stone-400">(optional)</span>
            </Label>
            <div className="relative">
              <Globe className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
              <Input
                id="website"
                name="website"
                type="url"
                defaultValue={restaurant.website ?? ''}
                placeholder="https://yourrestaurant.in"
                className="pl-9"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="address" className="mb-1.5 block">
              Street address
            </Label>
            <Input
              id="address"
              name="address"
              defaultValue={restaurant.address ?? ''}
              placeholder="Shop / building, street, area"
              maxLength={500}
            />
          </div>
          <div>
            <Label htmlFor="city" className="mb-1.5 block">
              City
            </Label>
            <Input
              id="city"
              name="city"
              defaultValue={restaurant.city ?? ''}
              placeholder="Bengaluru"
              maxLength={100}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="state" className="mb-1.5 block">
                State
              </Label>
              <Input
                id="state"
                name="state"
                defaultValue={restaurant.state ?? ''}
                placeholder="Karnataka"
                maxLength={100}
              />
            </div>
            <div>
              <Label htmlFor="postalCode" className="mb-1.5 block">
                PIN code
              </Label>
              <Input
                id="postalCode"
                name="postalCode"
                defaultValue={restaurant.postalCode ?? ''}
                placeholder="560001"
                maxLength={20}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone-500">
          Changes appear on your public menu as soon as you save.
        </p>
        <Button type="submit" size="lg" className="rounded-full px-6" disabled={pending}>
          <Save className="size-4" />
          {pending ? 'Saving…' : 'Save restaurant profile'}
        </Button>
      </div>
    </form>
  );
}
