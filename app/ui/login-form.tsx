'use client';

import { useActionState } from 'react';
import { authenticate } from '@/app/lib/actions';

export default function LoginForm() {
  const [errorMessage, formAction, isPending] =
    useActionState(authenticate, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <h1 className="text-2xl font-bold">
        Please log in to continue.
      </h1>

      <input
        name="email"
        type="email"
        placeholder="Email"
        className="w-full rounded border p-3"
        required
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        className="w-full rounded border p-3"
        required
        minLength={6}
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded bg-blue-500 p-3 text-white"
      >
        Log in
      </button>

      {errorMessage && (
        <p role="alert" className="text-red-500">
          {errorMessage}
        </p>
      )}
    </form>
  );
}