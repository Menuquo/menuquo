export const TRIAL_DAYS = 14;
export const PARTNER_CLIENT_TRIAL_DAYS = 30;
export const INVITE_TTL_DAYS = 14;
export const STAFF_INVITE_TTL_DAYS = 7;
export const ACTIVE_RESTAURANT_COOKIE = 'mq_restaurant';

export const USER_ROLES = [
  'platform_admin',
  'restaurant_owner',
  'restaurant_staff',
  'partner',
  'partner_staff',
] as const;

export const BILLING_EVENT_LABELS: Record<string, string> = {
  subscription_created: 'Subscription created',
  subscription_renewed: 'Subscription renewed',
  subscription_canceled: 'Subscription canceled',
  payment_succeeded: 'Payment succeeded',
  payment_failed: 'Payment failed',
  refund_issued: 'Refund issued',
  chargeback_received: 'Chargeback received',
  partner_payout_initiated: 'Partner payout initiated',
  partner_payout_completed: 'Partner payout completed',
  partner_payout_failed: 'Partner payout failed',
};
