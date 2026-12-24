import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/drizzle';
import { bugReports } from '@/lib/db/schema';

/**
 * Receives the one-click bug report sent by the error pages. The payload is
 * always written to the server log (visible in Vercel Runtime Logs) and, when
 * the database is reachable, also stored in `bug_reports` — so a failure of the
 * database itself is still recorded.
 */

// Keep the payload small: this endpoint is public.
const MAX_STRING = 1000;

const reportSchema = z.object({
  errorId: z.string().trim().max(64).optional(),
  digest: z.string().trim().max(64).optional(),
  reference: z.string().trim().max(120).optional(),
  note: z.string().trim().max(MAX_STRING).optional(),
  path: z.string().trim().max(500).optional(),
  message: z.string().trim().max(MAX_STRING).optional(),
});

// Very small per-process guard against repeated taps / scripted spam.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const recent = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) return true;
  hits.push(now);
  recent.set(ip, hits);
  // Bound the map size.
  if (recent.size > 5000) {
    for (const [key, value] of recent) {
      if (!value.length || now - value[value.length - 1] >= WINDOW_MS) recent.delete(key);
    }
  }
  return false;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: 'too_many_requests' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'invalid_report' }, { status: 400 });
  }

  const { errorId, digest, reference, note, path, message } = parsed.data;
  const record = {
    digest: digest || reference || null,
    errorId: errorId || null,
    errorMessage: message || null,
    pathname: path || null,
    reference: reference || null,
    note: note || null,
    source: 'error_page',
    userAgent: request.headers.get('user-agent')?.slice(0, MAX_STRING) || null,
  };

  // Always log, so the report survives even if the insert below fails.
  console.error('[menquo:bug-report]', JSON.stringify(record));

  try {
    await db.insert(bugReports).values(record);
  } catch (err) {
    // The visitor already has the reference code and the log entry above; a
    // failed insert must not turn into another visible error.
    console.error('[menquo:bug-report] insert failed', err);
  }

  return NextResponse.json({ ok: true });
}
