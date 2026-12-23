'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu as MenuIcon, X } from 'lucide-react';
import { Logo } from './logo';

const links = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/#partners', label: 'For partners' },
];

/**
 * Floating pill header, inspired by the Collage template: a rounded white
 * bar that hovers over the cream page canvas, serif wordmark on the left,
 * a black "Start free" pill on the right.
 */
export function PublicHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <div className="relative mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-[26px] border border-stone-900/5 bg-white/95 py-2 pl-4 pr-2 shadow-[0_22px_45px_-22px_rgb(28_25_23/_0.35)] backdrop-blur-md">
        <Logo
          className="gap-2"
          wordmarkClassName="font-serif text-xl font-medium tracking-normal text-stone-950"
        />

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href="/sign-in"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 md:block"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-full bg-stone-950 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-stone-700"
          >
            Start free
          </Link>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-stone-100 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="size-4.5" /> : <MenuIcon className="size-4.5" />}
          </button>
        </div>

        {open && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] rounded-[24px] border border-stone-900/5 bg-white p-3 shadow-[0_28px_55px_-20px_rgb(28_25_23/_0.3)] lg:hidden">
            <nav className="flex flex-col">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                href="/sign-in"
                onClick={() => setOpen(false)}
                className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-center text-sm font-medium text-stone-700"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setOpen(false)}
                className="rounded-full bg-stone-950 px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Start free
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
