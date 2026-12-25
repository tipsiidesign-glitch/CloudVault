import React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Pause, Play } from 'lucide-react';
import type { TransferItem } from '../../types';
import { formatBytes, formatEta, formatPercent, formatSpeed } from '../../utils/formatters';
import { ProgressBar } from '../ui/ProgressBar';
import { Button } from '../ui/Button';

interface ActiveTransfersCompactProps {
  transfers: TransferItem[];
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onViewAll: () => void;
}

export const ActiveTransfersCompact: React.FC<ActiveTransfersCompactProps> = ({
  transfers,
  onPause,
  onResume,
  onViewAll,
}) => {
  const queue = transfers.filter((t) => t.status === 'active' || t.status === 'paused').slice(0, 4);

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--cv-border)]">
        <div>
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Active transfers</h3>
          <p className="text-xs text-[var(--cv-text-muted)]">Simulated queue activity</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowRight className="w-3.5 h-3.5" />}
          onClick={onViewAll}
        >
          Manage queue
        </Button>
      </div>

      {queue.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-8 text-xs text-[var(--cv-text-muted)]">
          No active or paused transfers in the demo queue.
        </div>
      ) : (
        <div className="divide-y divide-[var(--cv-border)]">
          {queue.map((item) => {
            const pct = formatPercent(item.transferredBytes, item.fileSizeBytes);
            return (
              <div key={item.id} className="px-4 py-3 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {item.direction === 'upload' ? (
                      <ArrowUp className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    )}
                    <span className="text-[13px] font-medium text-[var(--cv-text)] truncate">
                      {item.fileName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => (item.status === 'active' ? onPause(item.id) : onResume(item.id))}
                    aria-label={item.status === 'active' ? 'Pause transfer' : 'Resume transfer'}
                    className="p-1.5 rounded-md text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] transition-colors cursor-pointer"
                  >
                    {item.status === 'active' ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <ProgressBar
                  value={pct}
                  color={item.status === 'paused' ? '#6B7280' : item.direction === 'upload' ? '#3B82F6' : '#10B981'}
                  heightClass="h-1.5"
                />

                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[var(--cv-text-muted)]">
                  <span>
                    {formatBytes(item.transferredBytes)} / {formatBytes(item.fileSizeBytes)} · {pct}%
                  </span>
                  <span>
                    {item.status === 'paused'
                      ? 'Paused (demo)'
                      : `${formatSpeed(item.speedBytesPerSec)} · ${formatEta(item.etaSeconds)}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
