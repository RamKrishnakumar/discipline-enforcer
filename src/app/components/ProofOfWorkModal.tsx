'use client';

import { useState } from 'react';

interface ProofOfWorkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (proof: string) => void;
  blockTitle: string;
}

export default function ProofOfWorkModal({ isOpen, onClose, onSubmit, blockTitle }: ProofOfWorkModalProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function handleSubmit() {
    if (text.trim().length < 10) {
      setError('Write at least 2 sentences (10+ characters)');
      return;
    }
    onSubmit(text.trim());
    setText('');
    setError('');
  }

  function handleClose() {
    setText('');
    setError('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30">
      <div className="w-full max-w-md border border-border bg-card p-6 shadow-card">
        <h3 className="font-heading text-lg font-semibold text-ink">
          Proof of Work: {blockTitle}
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          Describe what you accomplished in at least 2 sentences.
        </p>
        <textarea
          value={text}
          onChange={(e) => { setText(e.target.value); setError(''); }}
          rows={4}
          className="mt-3 w-full border border-border bg-canvas p-3 font-mono text-sm text-ink placeholder:text-neutral focus:border-cobalt focus:outline-none"
          placeholder="Today I solved 3 LeetCode problems on binary trees. Practiced iterative inorder traversal and built a BST validator using min/max bounds."
        />
        {error && <p className="mt-1 text-sm text-vermilion">{error}</p>}
        <div className="mt-4 flex gap-3">
          <button
            onClick={handleSubmit}
            className="bg-emerald px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Submit
          </button>
          <button
            onClick={handleClose}
            className="border border-border px-4 py-2 text-sm text-ink-muted hover:bg-sidebar"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
