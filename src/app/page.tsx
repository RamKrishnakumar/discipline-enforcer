'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import LiveClock from './components/LiveClock';
import BlockCard, { BlockData } from './components/BlockCard';
import StreakPanel from './components/StreakPanel';
import ProofOfWorkModal from './components/ProofOfWorkModal';

interface Block {
  id: string;
  templateId: string;
  date: string;
  state: string;
  startedAt: string | null;
  completedAt: string | null;
  proofOfWork: string | null;
  confirmationAt: string | null;
  escalationCount: number;
  template: {
    id: string;
    title: string;
    description: string | null;
    startTime: string;
    endTime: string;
    frequency: string;
    frequencyDays: number | null;
    requiresProofOfWork: boolean;
    requiresConfirmation: boolean;
    confirmationLabel: string | null;
    isHardStop: boolean;
    hardStopMinutes: number | null;
    priority: number;
    streakTaskKey: string | null;
    gateKeepers: string[];
    rotationProjects: string[];
    sortOrder: number;
  };
}

interface Streak {
  id: string;
  taskKey: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
}

export default function Dashboard() {
  const router = useRouter();
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [streaks, setStreaks] = useState<Streak[]>([]);
  const [loading, setLoading] = useState(true);
  const [proofModal, setProofModal] = useState<{ open: boolean; blockId: string; title: string }>({
    open: false,
    blockId: '',
    title: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const [authRes, blocksRes, streaksRes] = await Promise.all([
        fetch('/api/auth'),
        fetch('/api/blocks'),
        fetch('/api/streaks'),
      ]);

      if (!authRes.ok) {
        router.push('/login');
        return;
      }

      const authData = await authRes.json();
      if (!authData.authenticated) {
        router.push('/login');
        return;
      }

      if (blocksRes.ok) {
        const blocksData = await blocksRes.json();
        setBlocks(blocksData);
      }

      if (streaksRes.ok) {
        const streaksData = await streaksRes.json();
        setStreaks(streaksData);
      }
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleStartBlock = async (blockId: string) => {
    const res = await fetch(`/api/blocks/${blockId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: 'IN_PROGRESS' }),
    });
    if (res.ok) fetchData();
  };

  const handleCompleteBlock = async (blockId: string) => {
    const res = await fetch(`/api/blocks/${blockId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: 'COMPLETED' }),
    });
    if (res.ok) fetchData();
  };

  const handleConfirmBlock = async (blockId: string) => {
    const res = await fetch(`/api/blocks/${blockId}/confirm`, {
      method: 'POST',
    });
    if (res.ok) fetchData();
  };

  const handleProofSubmit = async (proofOfWork: string) => {
    const res = await fetch(`/api/blocks/${proofModal.blockId}/proof`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proofOfWork }),
    });
    if (res.ok) {
      setProofModal({ open: false, blockId: '', title: '' });
      fetchData();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/login');
  };

  const completedToday = blocks.filter((b) => b.state === 'COMPLETED').length;
  const totalBlocks = blocks.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-canvas">
        <div className="text-ink-muted font-mono text-lg">Loading schedule...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold font-heading text-ink">Discipline Enforcer</h1>
          <p className="text-sm text-ink-muted">
            {completedToday}/{totalBlocks} blocks completed
          </p>
        </div>
        <div className="flex items-center gap-6">
          <LiveClock />
          <button
            onClick={handleLogout}
            className="text-sm text-ink-muted hover:text-ink transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        <main className="flex-1 max-w-3xl mx-auto px-6 py-6">
          <div className="space-y-3">
            {blocks.map((block) => (
              <BlockCard
                key={block.id}
                block={block as unknown as BlockData}
                allBlocks={blocks as unknown as BlockData[]}
                onStart={(id) => handleStartBlock(id)}
                onComplete={(id) => {
                  const b = blocks.find(x => x.id === id);
                  if (b?.template.requiresProofOfWork) {
                    setProofModal({ open: true, blockId: id, title: b.template.title });
                  } else {
                    handleCompleteBlock(id);
                  }
                }}
                onConfirm={(id) => handleConfirmBlock(id)}
                onProofSubmit={(id) => {
                  const b = blocks.find(x => x.id === id);
                  if (b) {
                    setProofModal({ open: true, blockId: id, title: b.template.title });
                  }
                }}
              />
            ))}
          </div>
        </main>

        <aside className="w-72 border-l border-border bg-sidebar p-6 hidden lg:block">
          <StreakPanel
            streaks={streaks}
            completedToday={completedToday}
            totalTracked={blocks.filter(b => b.template.streakTaskKey).length}
          />
        </aside>
      </div>

      <ProofOfWorkModal
        isOpen={proofModal.open}
        blockTitle={proofModal.title}
        onClose={() => setProofModal({ open: false, blockId: '', title: '' })}
        onSubmit={handleProofSubmit}
      />
    </div>
  );
}
