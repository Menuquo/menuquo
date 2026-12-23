import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  bestAccess,
  canEdit,
  canManage,
  computeMenquoFee,
  computePartnerShare,
  hasAccess,
  isOwner,
  isReservedSlug,
  partnerCanManageRestaurant,
  resolveWorkspaceAccess,
  slugify,
} from '../lib/auth/roles';

describe('hasAccess / role ranks', () => {
  it('grants view to every access level, denies null', () => {
    assert.equal(hasAccess('viewer', 'view'), true);
    assert.equal(hasAccess('staff', 'view'), true);
    assert.equal(hasAccess('manager', 'view'), true);
    assert.equal(hasAccess('partner_manager', 'view'), true);
    assert.equal(hasAccess('owner', 'view'), true);
    assert.equal(hasAccess(null, 'view'), false);
  });

  it('keeps staff read-only (no edit / manage / owner)', () => {
    assert.equal(canEdit('staff'), false);
    assert.equal(canManage('staff'), false);
    assert.equal(isOwner('staff'), false);
    assert.equal(canEdit('viewer'), false);
  });

  it('lets managers and partner managers edit but not own', () => {
    for (const role of ['manager', 'partner_manager'] as const) {
      assert.equal(canEdit(role), true);
      assert.equal(canManage(role), true);
      assert.equal(isOwner(role), false);
      assert.equal(hasAccess(role, 'owner'), false);
    }
  });

  it('reserves owner-only actions for owners', () => {
    assert.equal(isOwner('owner'), true);
    assert.equal(canEdit('owner'), true);
    assert.equal(canManage('owner'), true);
  });

  it('bestAccess picks the higher rank and tolerates nulls', () => {
    assert.equal(bestAccess(null, 'staff'), 'staff');
    assert.equal(bestAccess('manager', null), 'manager');
    assert.equal(bestAccess('staff', 'manager'), 'manager');
    assert.equal(bestAccess('partner_manager', 'manager'), 'partner_manager');
    assert.equal(bestAccess('manager', 'owner'), 'owner');
    assert.equal(bestAccess('owner', 'viewer'), 'owner');
    assert.equal(bestAccess(null, null), null);
  });
});

describe('resolveWorkspaceAccess', () => {
  const base = { userId: 7, userRole: 'restaurant_owner' };

  it('gives owner when restaurant.ownerId matches', () => {
    assert.equal(
      resolveWorkspaceAccess({ ...base, restaurantOwnerId: 7 }),
      'owner'
    );
  });

  it('does not confuse partner attribution with ownership', () => {
    const access = resolveWorkspaceAccess({
      ...base,
      userRole: 'partner',
      restaurantOwnerId: null,
      partnerRelationship: {
        partnerUserId: 7,
        status: 'onboarding',
        retainsManagementAccess: true,
      },
    });
    assert.equal(access, 'partner_manager');
    assert.equal(isOwner(access), false);
  });

  it('honours membership roles when not the owner', () => {
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        userRole: 'manager',
        restaurantOwnerId: 1,
        membershipRole: 'manager',
      }),
      'manager'
    );
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        userRole: 'staff',
        restaurantOwnerId: 1,
        membershipRole: 'staff',
      }),
      'staff'
    );
  });

  it('a stale owner membership cannot outrank actual ownership rules? owner membership still resolves owner by role', () => {
    // Membership rows are only created for owners at claim time; still, verify
    // explicit owner membership behaves as owner.
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        restaurantOwnerId: 1,
        membershipRole: 'owner',
      }),
      'owner'
    );
  });

  it('gives revoked partners no partner access even with retains flag', () => {
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        userRole: 'partner',
        restaurantOwnerId: null,
        partnerRelationship: {
          partnerUserId: 7,
          status: 'revoked',
          retainsManagementAccess: true,
        },
      }),
      null
    );
  });

  it('partner keeps manager access after claim only while retained', () => {
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        userRole: 'partner',
        restaurantOwnerId: 1,
        partnerRelationship: {
          partnerUserId: 7,
          status: 'claimed',
          retainsManagementAccess: true,
        },
      }),
      'partner_manager'
    );
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        userRole: 'partner',
        restaurantOwnerId: 1,
        partnerRelationship: {
          partnerUserId: 7,
          status: 'claimed',
          retainsManagementAccess: false,
        },
      }),
      null
    );
  });

  it('ignores a partner relationship belonging to a different user', () => {
    assert.equal(
      resolveWorkspaceAccess({
        ...base,
        restaurantOwnerId: 1,
        partnerRelationship: {
          partnerUserId: 99,
          status: 'onboarding',
          retainsManagementAccess: true,
        },
      }),
      null
    );
  });
});

describe('partnerCanManageRestaurant', () => {
  it('allows onboarding regardless of retains flag', () => {
    assert.equal(partnerCanManageRestaurant('onboarding', false), true);
    assert.equal(partnerCanManageRestaurant('onboarding', true), true);
  });
  it('allows active/claimed only with delegated management retained', () => {
    assert.equal(partnerCanManageRestaurant('active', true), true);
    assert.equal(partnerCanManageRestaurant('active', false), false);
    assert.equal(partnerCanManageRestaurant('claimed', true), true);
    assert.equal(partnerCanManageRestaurant('claimed', false), false);
  });
  it('never allows revoked', () => {
    assert.equal(partnerCanManageRestaurant('revoked', true), false);
    assert.equal(partnerCanManageRestaurant('revoked', false), false);
  });
});

describe('computePartnerShare / computeMenquoFee', () => {
  it('handles fixed fee capped at customer price', () => {
    assert.equal(
      computePartnerShare({
        customerFacingPrice: 599,
        commissionType: 'fixed_fee',
        commissionValue: 500,
      }),
      500
    );
    assert.equal(
      computePartnerShare({
        customerFacingPrice: 400,
        commissionType: 'fixed_fee',
        commissionValue: 500,
      }),
      400
    );
    assert.equal(
      computePartnerShare({
        customerFacingPrice: 599,
        commissionType: 'fixed_fee',
        commissionValue: -10,
      }),
      0
    );
  });

  it('handles percentage commission and rounds to 2 decimals', () => {
    assert.equal(
      computePartnerShare({
        customerFacingPrice: 599,
        commissionType: 'percentage',
        commissionValue: 20,
      }),
      119.8
    );
    assert.equal(
      computePartnerShare({
        customerFacingPrice: 599,
        commissionType: 'percentage',
        commissionValue: 150,
      }),
      599
    );
  });

  it('menquo fee is the remainder, never negative', () => {
    assert.equal(computeMenquoFee(599, 500), 99);
    assert.equal(computeMenquoFee(799, 650), 149);
    assert.equal(computeMenquoFee(100, 150), 0);
  });
});

describe('slugify / isReservedSlug', () => {
  it('slugifies names cleanly', () => {
    assert.equal(slugify("Spice Garden's — Bangalore!"), 'spice-gardens-bangalore');
    assert.equal(slugify('  Coastal   Curry House  '), 'coastal-curry-house');
    assert.equal(slugify('!!!'), '');
  });
  it('flags reserved slugs', () => {
    assert.equal(isReservedSlug('admin'), true);
    assert.equal(isReservedSlug('r'), true);
    assert.equal(isReservedSlug('spice-garden'), false);
  });
});
