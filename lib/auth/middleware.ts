import { z } from 'zod';
import { User, Restaurant, Subscription } from '@/lib/db/schema';
import { getUser, getUserRestaurant } from '@/lib/db/queries';
import { redirect, unstable_rethrow } from 'next/navigation';

export type ActionState = {
  error?: string;
  success?: string;
  [key: string]: any;
};

const FALLBACK_ACTION_ERROR =
  'Something went wrong while saving. No changes were made — please try again, and if it keeps happening, contact support@menuquo.com.';

/**
 * Turns an unexpected server-action failure into a message the visitor can read
 * on the form itself, instead of a crash page. Next's internal control-flow
 * errors (redirect, notFound, unauthorized, dynamic-rendering errors) are
 * rethrown first so the framework can still handle them.
 */
async function runAction<T>(
  action: () => Promise<T>,
  label: string
): Promise<T | ActionState> {
  try {
    return await action();
  } catch (err) {
    unstable_rethrow(err);
    console.error(`[menquo:action] ${label} failed`, err);
    return { error: FALLBACK_ACTION_ERROR };
  }
}

// Restaurant with subscription for billing contexts
export type RestaurantWithSubscription = Restaurant & {
  subscription: Subscription | null;
};

type ValidatedActionFunction<S extends z.ZodType<any, any>, T> = (
  data: z.infer<S>,
  formData: FormData
) => Promise<T>;

export function validatedAction<S extends z.ZodType<any, any>, T>(
  schema: S,
  action: ValidatedActionFunction<S, T>
) {
  return async (prevState: ActionState, formData: FormData) => {
    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return runAction(
      () => action(result.data, formData),
      action.name || 'validatedAction'
    );
  };
}

type ValidatedActionWithUserFunction<S extends z.ZodType<any, any>, T> = (
  data: z.infer<S>,
  formData: FormData,
  user: User
) => Promise<T>;

export function validatedActionWithUser<S extends z.ZodType<any, any>, T>(
  schema: S,
  action: ValidatedActionWithUserFunction<S, T>
) {
  return async (prevState: ActionState, formData: FormData) => {
    const user = await getUser();
    if (!user) {
      return {
        error: 'Your session has ended. Please sign in again and try once more.',
      };
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return runAction(
      () => action(result.data, formData, user),
      action.name || 'validatedActionWithUser'
    );
  };
}

type ValidatedActionWithRestaurantFunction<S extends z.ZodType<any, any>, T> = (
  data: z.infer<S>,
  formData: FormData,
  user: User,
  restaurant: RestaurantWithSubscription
) => Promise<T>;

export function validatedActionWithRestaurant<S extends z.ZodType<any, any>, T>(
  schema: S,
  action: ValidatedActionWithRestaurantFunction<S, T>
) {
  return async (prevState: ActionState, formData: FormData) => {
    const user = await getUser();
    if (!user) {
      return {
        error: 'Your session has ended. Please sign in again and try once more.',
      };
    }

    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) {
      return {
        error:
          'No restaurant was found for this account. Open the dashboard and choose a restaurant first.',
      };
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return runAction(
      () => action(result.data, formData, user, restaurant),
      action.name || 'validatedActionWithRestaurant'
    );
  };
}

export async function requireAuth() {
  const user = await getUser();
  if (!user) {
    redirect('/sign-in');
  }
  return user;
}

export async function requireRestaurant() {
  const user = await requireAuth();
  const restaurant = await getUserRestaurant(user.id);
  if (!restaurant) {
    redirect('/onboarding');
  }
  return { user, restaurant };
}

export async function requireRole(
  allowedRoles: ('platform_admin' | 'restaurant_owner' | 'restaurant_staff' | 'partner' | 'partner_staff')[]
) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    redirect('/unauthorized');
  }
  return user;
}