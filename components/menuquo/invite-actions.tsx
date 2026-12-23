'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ArrowRight, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAction } from '@/hooks/use-action';
import { useToast } from '@/hooks/use-toast';
import { acceptInvitation } from '@/lib/actions/team';
import { signOut } from '@/app/(login)/actions';

export function AcceptInviteButton({ token }: { token: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const { run, pending } = useAction();

  async function handleAccept() {
    const fd = new FormData();
    fd.set('token', token);
    const result = await run(acceptInvitation, fd, {
      refresh: false,
      successMessage: null,
      onSuccess: (res) => {
        if (res.message) toast({ title: res.message });
        router.push('/dashboard');
        router.refresh();
      },
    });
    if (!result.ok) {
      // Errors are already surfaced as a destructive toast by useAction.
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      className="h-12 w-full rounded-full text-base font-semibold shadow-[0_12px_28px_-12px_hsl(25_75%_42%_/_0.7)]"
      onClick={handleAccept}
      disabled={pending}
    >
      {pending ? (
        'Accepting invitation…'
      ) : (
        <>
          Accept invitation
          <ArrowRight className="size-4" />
        </>
      )}
    </Button>
  );
}

export function SwitchAccountButton({ nextHref }: { nextHref: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSwitch() {
    setError(null);
    startTransition(async () => {
      try {
        await signOut();
        router.push(nextHref);
        router.refresh();
      } catch {
        setError('Could not sign out. Please try again.');
      }
    });
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full rounded-full bg-white"
        onClick={handleSwitch}
        disabled={pending}
      >
        <LogOut className="size-4" />
        {pending ? 'Signing out…' : 'Use a different account'}
      </Button>
      {error && <p className="text-center text-xs text-red-600">{error}</p>}
    </div>
  );
}
