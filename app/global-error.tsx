'use client';

import './globals.css';
import { ErrorShell } from '@/components/menuquo/error-shell';
import { fontVariables } from './fonts';

/**
 * Overrides Next's built-in "Application error: a server-side exception has
 * occurred … Digest" page. Because this page renders when the root layout
 * itself has failed, it must supply its own <html> and <body> tags and import
 * the global stylesheet.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <ErrorShell
          eyebrow="Unexpected MENQUO error"
          title="We hit a snag."
          italic="This page could not be shown."
          message="We are sorry for the inconvenience. Everything about this failure — including the reference code below — is recorded in our server logs, so our team can track it down and fix it."
          code={error.digest ?? null}
          errorId={error.digest}
          digest={error.digest}
          onRetry={reset}
        />
      </body>
    </html>
  );
}
