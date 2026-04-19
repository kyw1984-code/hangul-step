'use client';

import { useState } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function EmailCaptureForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;
    setStatus('loading');
    setErrorMsg(null);

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Subscription failed');
      }
      setStatus('success');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setErrorMsg((err as Error).message);
    }
  };

  if (status === 'success') {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-green-50 p-5 text-center ring-1 ring-green-200">
        <p className="text-base font-semibold text-green-900">
          You&apos;re on the list 🎉
        </p>
        <p className="mt-1 text-sm text-green-800">
          We&apos;ll email your launch discount when the app ships.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md gap-2">
      <input
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="your@email.com"
        disabled={status === 'loading'}
        className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-600/90 disabled:opacity-60"
      >
        {status === 'loading' ? '…' : 'Notify me'}
      </button>
      {status === 'error' && errorMsg ? (
        <p className="absolute mt-14 text-xs text-red-600">{errorMsg}</p>
      ) : null}
    </form>
  );
}
