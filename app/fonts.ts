import localFont from 'next/font/local';

/**
 * Self-hosted copies of the Google Fonts we use for the Collage design system.
 *
 * These used to be loaded through `next/font/google`, which fetches CSS from
 * fonts.googleapis.com during `next build`. That made production builds depend
 * on Google's response format: when Google answers with dynamic "kit" URLs
 * (https://fonts.gstatic.com/l/font?kit=…&skey=…&v=…) Turbopack's font loader
 * rejects them ("next/font/google queries have exactly one entry") and the
 * Vercel build fails. Shipping the woff2 files in the repo keeps builds
 * deterministic, and visitors no longer make a third-party font request.
 *
 * Files are the `latin` subset woff2 served by Google Fonts:
 * - Instrument Serif 400 normal + italic
 * - DM Sans variable 400–700 (normal)
 * - DM Mono 400, 500 (normal)
 */

export const instrumentSerif = localFont({
  src: [
    {
      path: './fonts/instrument-serif-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/instrument-serif-latin-400-italic.woff2',
      weight: '400',
      style: 'italic',
    },
  ],
  variable: '--font-instrument-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

export const dmSans = localFont({
  src: [
    {
      path: './fonts/dm-sans-latin-400-700-normal.woff2',
      weight: '400 700',
      style: 'normal',
    },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

export const dmMono = localFont({
  src: [
    {
      path: './fonts/dm-mono-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/dm-mono-latin-500-normal.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  variable: '--font-dm-mono',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

export const fontVariables = `${instrumentSerif.variable} ${dmSans.variable} ${dmMono.variable}`;
