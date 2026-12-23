/**
 * Resets demo data created during QA to its canonical state:
 * - Deletes the ad-hoc "Monsoon Grill" test restaurant (if present) and all its rows.
 * - Deletes the ad-hoc "newowner" test user (created while testing the claim flow).
 * - Leaves Spice Garden (claimed, active) and Coastal Curry House (to be reset by
 *   scripts/backfill-demo.ts) untouched except for newowner's membership.
 *
 * Usage: npx tsx scripts/reset-demo-state.ts
 */
import { db } from '../lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function q(s: string) {
  const r = await db.execute(sql.raw(s));
  return (r as { rowCount?: number }).rowCount ?? 0;
}

/** postgres-js returns plain arrays of rows from raw queries. */
function pickRows(r: unknown): Record<string, unknown>[] {
  if (Array.isArray(r)) return r as Record<string, unknown>[];
  return ((r as { rows?: Record<string, unknown>[] }).rows ?? []);
}

async function main() {
  // 1. Find the ad-hoc test restaurant by slug.
  const rows = await db.execute(sql.raw(`select id from restaurants where slug = 'monsoon-grill'`));
  const rids = pickRows(rows)
    .map((r) => Number(r.id))
    .filter((id) => Number.isInteger(id));

  for (const rid of rids) {
    console.log(`Cleaning up Monsoon Grill (restaurant id ${rid})...`);
    console.log('  billing_events', await q(`delete from billing_events where restaurant_id = ${rid}`));
    console.log('  activity_logs', await q(`delete from activity_logs where restaurant_id = ${rid}`));
    console.log('  qr_codes', await q(`delete from qr_codes where restaurant_id = ${rid}`));
    console.log('  menu_items', await q(`delete from menu_items where restaurant_id = ${rid}`));
    console.log('  menu_categories', await q(`delete from menu_categories where restaurant_id = ${rid}`));
    console.log('  invitations', await q(`delete from invitations where restaurant_id = ${rid}`));
    console.log('  partner_restaurants', await q(`delete from partner_restaurants where restaurant_id = ${rid}`));
    console.log('  subscriptions', await q(`delete from subscriptions where restaurant_id = ${rid}`));
    console.log('  restaurant_members', await q(`delete from restaurant_members where restaurant_id = ${rid}`));
    console.log('  restaurants', await q(`delete from restaurants where id = ${rid}`));
  }
  if (rids.length === 0) console.log('No Monsoon Grill restaurant found; nothing to delete.');

  // 2. Delete the ad-hoc newowner test user (only if it is not one of the 3 demo accounts).
  const urows = await db.execute(
    sql.raw(`select id from users where email = 'newowner@demo.menquo.in'`)
  );
  const uids = pickRows(urows)
    .map((r) => Number(r.id))
    .filter((id) => Number.isInteger(id));
  for (const uid of uids) {
    console.log(`Cleaning up test user ${uid} (newowner@demo.menquo.in)...`);
    // Release ownership so the FK holds; backfill sets the restaurant back to draft.
    console.log('  release restaurant ownership', await q(`update restaurants set owner_id = null, status = 'draft', email = 'newowner@demo.menquo.in' where owner_id = ${uid}`));
    console.log('  release partner claim fields', await q(`update partner_restaurants set claimed_by = null, claimed_at = null where claimed_by = ${uid}`));
    console.log('  invitations.accepted_by → null', await q(`update invitations set accepted_by = null where accepted_by = ${uid}`));
    console.log('  activity_logs', await q(`delete from activity_logs where user_id = ${uid}`));
    console.log('  restaurant_members', await q(`delete from restaurant_members where user_id = ${uid}`));
    console.log('  users', await q(`delete from users where id = ${uid}`));
  }
  if (uids.length === 0) console.log('No newowner test user found; nothing to delete.');

  console.log('✅ Demo reset complete. Now run: npx tsx scripts/backfill-demo.ts');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
