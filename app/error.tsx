'use client';

import { ErrorShell } from '@/components/menuquo/error-shell';

/**
 * Catches render and server-component failures inside the app layout, so a
 * visitor never sees Next's built-in "Application error … Digest" page.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorShell
      eyebrow="Something went wrong"
      title="This part of MENQUO"
      italic="did not load."
      message="We are sorry for the interruption. The problem is recorded on our side with the reference code below, and our team is working on it."
      code={error.digest ?? null}
      errorId={error.digest}
      onRetry={reset}
    />
  );
}
