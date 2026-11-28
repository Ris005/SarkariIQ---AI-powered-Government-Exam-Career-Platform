'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, authRequest } from '@/lib/auth';
import { useAuth } from '@/components/AuthProvider';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, refresh, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-12">Loading...</div>;
  if (!user) return null;
  return <AccountContent initialUser={user} refresh={refresh} logout={async () => { await logout(); router.push('/'); }} />;
}

function AccountContent({
  initialUser,
  refresh,
  logout,
}: {
  initialUser: AuthUser;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}) {
  const [saved, setSaved] = useState<Array<{ slug: string; title: string; organization: string }>>([]);
  const [form, setForm] = useState<AuthUser>(initialUser);
  const [message, setMessage] = useState('');

  useEffect(() => {
    authRequest('/saved/').then(setSaved).catch(() => setSaved([]));
  }, []);

  async function saveProfile() {
    if (!form) return;
    try {
      await authRequest('/profile/', {
        method: 'PATCH',
        body: JSON.stringify({ first_name: form.first_name, last_name: form.last_name, email: form.email }),
      });
      await refresh();
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My account</h1>
        <button onClick={() => void logout()} className="rounded-lg border px-4 py-2 font-semibold">Sign out</button>
      </div>
      <section className="rounded-xl border p-5 space-y-4">
        <h2 className="font-bold">Profile</h2>
        {message && <p className="text-sm">{message}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">First name
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
          </label>
          <label className="text-sm font-semibold">Last name
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </label>
        </div>
        <label className="block text-sm font-semibold">Email
          <input type="email" className="mt-1 w-full rounded-lg border px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <button onClick={saveProfile} className="rounded-lg bg-[#1a3a5c] px-4 py-2 font-bold text-white">Save profile</button>
      </section>
      <section className="rounded-xl border p-5">
        <h2 className="font-bold mb-3">Saved jobs</h2>
        {saved.length === 0 ? <p className="text-sm text-gray-500">No saved jobs yet.</p> : (
          <ul className="space-y-2">
            {saved.map((job) => (
              <li key={job.slug}><Link className="text-[#1a3a5c] dark:text-blue-300 font-semibold" href={`/jobs/${job.slug}`}>{job.title}</Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
