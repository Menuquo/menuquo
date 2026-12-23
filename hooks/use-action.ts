'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import type { ActionResult } from '@/lib/actions/types';

type RunOptions<T> = {
  /** Override the toast success message. Pass null to stay silent. */
  successMessage?: string | null | ((data: T | undefined) => string);
  onSuccess?: (result: ActionResult<T>) => void;
  /** Refresh server components after success. Defaults to true. */
  refresh?: boolean;
};

/**
 * Small client helper for imperative server-action forms.
 * Server actions return ActionResult; this surfaces errors as toasts and
 * refreshes the current route on success.
 */
export function useAction() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function run<T>(
    action: (formData: FormData) => Promise<ActionResult<T>>,
    formData?: FormData,
    options: RunOptions<T> = {}
  ): Promise<ActionResult<T>> {
    const fd = formData ?? new FormData();

    return new Promise((resolve) => {
      startTransition(async () => {
        try {
          const result = await action(fd);
          if (result.ok) {
            const message =
              typeof options.successMessage === 'function'
                ? options.successMessage(result.data)
                : options.successMessage === null
                  ? null
                  : (options.successMessage ?? result.message);
            if (message) toast({ title: message });
            options.onSuccess?.(result);
            if (options.refresh !== false) router.refresh();
          } else {
            toast({
              variant: 'destructive',
              title: 'That didn’t work',
              description: result.error || 'Please try again.',
            });
          }
          resolve(result);
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'Something went wrong',
            description:
              error instanceof Error ? error.message : 'Please try again.',
          });
          resolve({ ok: false, error: 'Unexpected error' });
        }
      });
    });
  }

  return { run, pending };
}
