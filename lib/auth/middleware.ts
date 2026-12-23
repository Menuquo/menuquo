import { z } from 'zod';
import { User, Restaurant, Subscription } from '@/lib/db/schema';
import { getUser, getUserRestaurant } from '@/lib/db/queries';
import { redirect } from 'next/navigation';

export type ActionState = {
  error?: string;
  success?: string;
  [key: string]: any;
};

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

    return action(result.data, formData);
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
      throw new Error('User is not authenticated');
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return action(result.data, formData, user);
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
      throw new Error('User is not authenticated');
    }

    const restaurant = await getUserRestaurant(user.id);
    if (!restaurant) {
      throw new Error('No restaurant found for user');
    }

    const result = schema.safeParse(Object.fromEntries(formData));
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    return action(result.data, formData, user, restaurant);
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