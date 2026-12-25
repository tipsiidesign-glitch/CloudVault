import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { TransferRow } from '../components/transfers/TransferRow';
import { formatSpeed } from '../utils/formatters';

type TransferTab = 'all' | 'uploads' | 'downloads' | 'completed' | 'failed';

export const Transfers: React.FC = () => {
  const {
    transfers,
    pauseTransfer,
    resumeTransfer,
    cancelTransfer,
    retryTransfer,
    clearCompletedTransfers,
  } = useApp();

  const [tab, setTab] = useState<TransferTab>('all');

  const counts = useMemo(() => {
    const uploads = transfers.filter(
      (t) => t.direction === 'upload' && (t.status === 'active' || t.status === 'paused')
    ).length;
    const downloads = transfers.filter(
      (t) => t.direction === 'download' && (t.status === 'active' || t.status === 'paused')
    ).length;
    const completed = transfers.filter((t) => t.status === 'completed').length;
    const failed = transfers.filter((t) => t.status === 'failed' || t.status === 'cancelled').length;
    const combinedSpeed = transfers
      .filter((t) => t.status === 'active')
      .reduce((sum, t) => sum + t.speedBytesPerSec, 0);
    return { uploads, downloads, completed, failed, combinedSpeed };
  }, [transfers]);

  const filtered = useMemo(() => {
    switch (tab) {
      case 'uploads':
        return transfers.filter(
          (t) => t.direction === 'upload' && (t.status === 'active' || t.status === 'paused')
        );
      case 'downloads':
        return transfers.filter(
          (t) => t.direction === 'download' && (t.status === 'active' || t.status === 'paused')
        );
      case 'completed':
        return transfers.filter((t) => t.status === 'completed');
      case 'failed':
        return transfers.filter((t) => t.status === 'failed' || t.status === 'cancelled');
      default:
        return transfers;
    }
  }, [transfers, tab]);

  const tabs: Array<{ id: TransferTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: transfers.length },
    { id: 'uploads', label: 'Active uploads', count: counts.uploads },
    { id: 'downloads', label: 'Active downloads', count: counts.downloads },
    { id: 'completed', label: 'Completed', count: counts.completed },
    { id: 'failed', label: 'Failed', count: counts.failed },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            Transfers
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-text-muted)] tabular-nums">
            Simulated queue · No real file data is transferred in Phase 1
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={counts.completed === 0}
          icon={<Trash2 className="w-3.5 h-3.5" />}
          onClick={clearCompletedTransfers}
        >
          Clear completed (demo)
        </Button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3">
          <p className="text-xs text-[var(--cv-text-muted)]">Active uploads</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--cv-text)]">
            {counts.uploads}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3">
          <p className="text-xs text-[var(--cv-text-muted)]">Active downloads</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--cv-text)]">
            {counts.downloads}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3">
          <p className="text-xs text-[var(--cv-text-muted)]">Simulated throughput</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--cv-text)]">
            {counts.combinedSpeed > 0 ? formatSpeed(counts.combinedSpeed) : 'Idle'}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3">
          <p className="text-xs text-[var(--cv-text-muted)]">Failed / cancelled</p>
          <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[var(--cv-text)]">
            {counts.failed}
          </p>
        </div>
      </div>

      {/* Filter segmented bar */}
      <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] overflow-x-auto w-fit max-w-full">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              tab === item.id
                ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-sm'
                : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
            }`}
          >
            <span>{item.label}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-75">{item.count}</span>
          </button>
        ))}
      </div>

      {/* Transfer queue list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight className="w-5 h-5" />}
          title="No transfers in this view"
          description="Switch filter tabs to inspect other simulated uploads, downloads, or completed items."
          action={
            tab !== 'all' ? (
              <Button variant="secondary" size="sm" onClick={() => setTab('all')}>
                View all transfers
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] divide-y divide-[var(--cv-border)]">
          {filtered.map((item) => (
            <TransferRow
              key={item.id}
              item={item}
              onPause={pauseTransfer}
              onResume={resumeTransfer}
              onCancel={cancelTransfer}
              onRetry={retryTransfer}
            />
          ))}
        </div>
      )}
    </div>
  );
};
