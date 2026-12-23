'use client';

import { useRef, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, KeyRound, Mail, Save, Trash2, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAction } from '@/hooks/use-action';
import {
  changeOwnPassword,
  deleteOwnAccount,
  updateOwnAccount,
} from '@/lib/actions/account';

export function AccountDetailsForm({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const { run, pending } = useAction();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(updateOwnAccount, new FormData(event.currentTarget), {
      successMessage: 'Account details updated.',
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <UserRound className="size-4.5 text-primary" />
        <h2 className="font-display text-base font-bold text-stone-900">Your account</h2>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Your name and email address. This is separate from your public restaurant profile.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="account-name" className="mb-1.5 block">
            Full name
          </Label>
          <Input
            id="account-name"
            name="name"
            defaultValue={name}
            required
            maxLength={100}
            autoComplete="name"
          />
        </div>
        <div>
          <Label htmlFor="account-email" className="mb-1.5 block">
            Email address
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
            <Input
              id="account-email"
              name="email"
              type="email"
              defaultValue={email}
              required
              maxLength={255}
              autoComplete="email"
              className="pl-9"
            />
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button type="submit" className="rounded-full" disabled={pending}>
          <Save className="size-4" />
          {pending ? 'Saving…' : 'Save account details'}
        </Button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { run, pending } = useAction();
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = await run(changeOwnPassword, new FormData(event.currentTarget), {
      successMessage: 'Password updated.',
    });
    if (result.ok) formRef.current?.reset();
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <KeyRound className="size-4.5 text-primary" />
        <h2 className="font-display text-base font-bold text-stone-900">Change password</h2>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Use at least 8 characters. You’ll stay signed in on this device.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="current-password" className="mb-1.5 block">
            Current password
          </Label>
          <Input
            id="current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            maxLength={100}
          />
        </div>
        <div>
          <Label htmlFor="new-password" className="mb-1.5 block">
            New password
          </Label>
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={100}
          />
        </div>
        <div>
          <Label htmlFor="confirm-password" className="mb-1.5 block">
            Confirm new password
          </Label>
          <Input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={100}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <Button type="submit" className="rounded-full" disabled={pending}>
          {pending ? 'Updating…' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}

export function DeleteAccountForm() {
  const { run, pending } = useAction();
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (
      !window.confirm(
        'Delete your MENQUO account? You’ll be signed out immediately. This cannot be undone.'
      )
    )
      return;

    const result = await run(deleteOwnAccount, new FormData(form), {
      refresh: false,
    });
    if (result.ok) {
      router.push('/');
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-red-200 bg-red-50/50 p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="size-4.5 text-red-600" />
        <h2 className="font-display text-base font-bold text-red-900">Delete account</h2>
      </div>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-red-800/80">
        This permanently disables your login. Restaurant owners must transfer or close their
        restaurant first. Staff accounts can be deleted right away.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full max-w-xs">
          <Label htmlFor="delete-password" className="mb-1.5 block text-red-900">
            Confirm with your password
          </Label>
          <Input
            id="delete-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            maxLength={100}
            className="border-red-200 bg-white"
          />
        </div>
        <Button
          type="submit"
          variant="destructive"
          className="w-fit rounded-full"
          disabled={pending}
        >
          <Trash2 className="size-4" />
          {pending ? 'Deleting…' : 'Delete my account'}
        </Button>
      </div>
    </form>
  );
}
