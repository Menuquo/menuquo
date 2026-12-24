'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

/**
 * One-click bug report. Pressing the button submits the reference code, the
 * page the visitor was on and the technical details MENQUO already knows about
 * the failure. Optionally the visitor can add a sentence about what they were
 * trying to do.
 */
export function ReportBug({
  code,
  errorId,
  digest,
}: {
  code?: string | null;
  errorId?: string;
  digest?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);

  async function send() {
    if (status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/bug-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorId,
          digest,
          reference: code ?? null,
          note: note.trim() || null,
          path: typeof window !== 'undefined' ? window.location.pathname : null,
        }),
      });
      setStatus(res.ok ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    }
  }

  if (status === 'sent') {
    return (
      <div
        role="status"
        className="mt-6 flex items-start gap-2.5 rounded-tk-2xl border border-tk-mint-edge/50 bg-tk-mint-tint px-4 py-3.5 text-sm leading-relaxed text-foreground/80"
      >
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-tk-mint-edge" aria-hidden="true" />
        <span>
          Thank you &mdash; your report reached our team. We are on it, and you
          do not need to do anything else.
        </span>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-tk-2xl border border-border bg-background p-4">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
        Help us fix this
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        One tap sends us the reference code, where you were, and the technical
        details we already recorded. Nothing personal is included.
      </p>

      {status === 'failed' ? (
        <p role="alert" className="mt-3 text-xs leading-relaxed text-destructive">
          That report could not be sent. Please email{' '}
          <a
            href="mailto:support@menuquo.com"
            className="font-medium underline underline-offset-[3px]"
          >
            support@menuquo.com
          </a>{' '}
          instead.
        </p>
      ) : null}

      {showNote ? (
        <div className="mt-3">
          <label
            htmlFor="bug-note"
            className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground"
          >
            What were you doing? (optional)
          </label>
          <textarea
            id="bug-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="For example: I tapped Publish on my menu and this page appeared."
            className="w-full rounded-tk-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground shadow-tk-xs outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-foreground/20"
          />
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={send}
          disabled={status === 'sending'}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-4 text-[0.9375rem] font-medium text-background shadow-tk-xs transition-opacity disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Sending report…
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              Report a problem
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowNote((v) => !v)}
          className="inline-flex h-11 items-center justify-center px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          {showNote ? 'Hide details' : 'Add a note'}
        </button>
      </div>
    </div>
  );
}
