'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authRequest } from '@/lib/auth';
import { useAuth } from '@/components/AuthProvider';

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authRequest('/login/', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      await refresh();
      router.push('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">Sign in</h1>
      <form onSubmit={submit} className="space-y-4 rounded-xl border p-5">
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <label className="block text-sm font-semibold">Username or email
          <input className="mt-1 w-full rounded-lg border px-3 py-2" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoComplete="username" />
        </label>
        <label className="block text-sm font-semibold">Password
          <input type="password" className="mt-1 w-full rounded-lg border px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        <button disabled={busy} className="w-full rounded-lg bg-[#1a3a5c] px-4 py-2.5 font-bold text-white disabled:opacity-60">
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="text-center text-sm">New here? <Link className="text-[#ff6f00] font-bold" href="/register">Create an account</Link></p>
      </form>
    </div>
  );
}
