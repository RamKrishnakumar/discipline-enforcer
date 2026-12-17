'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });

      if (res.ok) {
        router.push('/');
      } else {
        setError('Invalid PIN');
        setPin('');
      }
    } catch {
      setError('Connection failed');
      setPin('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-card border border-border shadow-card p-8">
        <h1 className="font-heading text-2xl font-bold text-ink text-center mb-1">
          Discipline Enforcer
        </h1>
        <p className="text-ink-muted text-sm text-center mb-8">
          Enter PIN to continue
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            maxLength={8}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            autoFocus
            className="w-full border border-border bg-canvas px-4 py-3 text-center text-2xl font-mono tracking-widest text-ink placeholder:text-neutral focus:outline-none focus:border-ink"
          />

          {error && (
            <p className="text-vermilion text-sm text-center mt-3">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || pin.length === 0}
            className="w-full mt-6 bg-[#1C1B18] text-white font-heading font-semibold py-3 text-sm uppercase tracking-wider disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            {loading ? 'Verifying...' : 'Enter'}
          </button>
        </form>
      </div>
    </div>
  );
}
