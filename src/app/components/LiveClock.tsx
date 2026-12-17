'use client';

import { useState, useEffect } from 'react';

const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!now) {
    return (
      <div className="text-center">
        <div className="font-mono text-4xl tracking-tight text-ink">--:--:-- IST</div>
        <div className="mt-1 text-sm text-ink-muted">Loading...</div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="font-mono text-4xl tracking-tight text-ink">
        {timeFormatter.format(now)} <span className="text-lg text-ink-muted">IST</span>
      </div>
      <div className="mt-1 text-sm text-ink-muted">{dateFormatter.format(now)}</div>
    </div>
  );
}
