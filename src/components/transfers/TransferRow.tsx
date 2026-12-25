import React from 'react';
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { TransferItem } from '../../types';
import {
  formatBytes,
  formatEta,
  formatPercent,
  formatSpeed,
  getProviderLabel,
} from '../../utils/formatters';
import { ProgressBar } from '../ui/ProgressBar';
import { ProviderLogo } from '../ui/ProviderLogo';
import { Button } from '../ui/Button';

interface TransferRowProps {
  item: TransferItem;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
}

export const TransferRow: React.FC<TransferRowProps> = ({
  item,
  onPause,
  onResume,
  onCancel,
  onRetry,
}) => {
  const pct = formatPercent(item.transferredBytes, item.fileSizeBytes);

  const statusColor =
    item.status === 'active'
      ? 'text-[var(--cv-accent)]'
      : item.status === 'completed'
        ? 'text-emerald-600 dark:text-emerald-400'
        : item.status === 'failed'
          ? 'text-red-600 dark:text-red-400'
          : 'text-[var(--cv-text-muted)]';

  const statusLabel =
    item.status === 'active'
      ? item.direction === 'upload'
        ? 'Uploading (demo)'
        : 'Downloading (demo)'
      : item.status === 'paused'
        ? 'Paused (demo)'
        : item.status === 'completed'
          ? 'Completed (demo)'
          : item.status === 'failed'
            ? 'Failed (demo)'
            : 'Cancelled (demo)';

  const barColor =
    item.status === 'failed'
      ? '#DC2626'
      : item.status === 'completed'
        ? '#10B981'
        : item.status === 'paused' || item.status === 'cancelled'
          ? '#6B7280'
          : item.direction === 'upload'
            ? '#3B82F6'
            : '#10B981';

  return (
    <div className="px-4 py-3.5 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center shrink-0 mt-0.5">
            {item.direction === 'upload' ? (
              <ArrowUp className="w-4 h-4 text-blue-500" />
            ) : (
              <ArrowDown className="w-4 h-4 text-emerald-500" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[13px] font-semibold text-[var(--cv-text)] truncate">
                {item.fileName}
              </p>
              <span className={`text-xs font-medium ${statusColor}`}>{statusLabel}</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--cv-text-muted)] font-mono truncate">
              {item.source} → {item.destination}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-11 sm:pl-0">
          {item.status === 'active' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={<Pause className="w-3.5 h-3.5" />}
                onClick={() => onPause(item.id)}
              >
                Pause
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-3.5 h-3.5" />}
                onClick={() => onCancel(item.id)}
              >
                Cancel
              </Button>
            </>
          )}
          {item.status === 'paused' && (
            <>
              <Button
                variant="primary"
                size="sm"
                icon={<Play className="w-3.5 h-3.5" />}
                onClick={() => onResume(item.id)}
              >
                Resume
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-3.5 h-3.5" />}
                onClick={() => onCancel(item.id)}
              >
                Cancel
              </Button>
            </>
          )}
          {(item.status === 'failed' || item.status === 'cancelled') && (
            <Button
              variant="secondary"
              size="sm"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => onRetry(item.id)}
            >
              Retry
            </Button>
          )}
        </div>
      </div>

      <ProgressBar value={pct} color={barColor} heightClass="h-1.5" />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[var(--cv-text-muted)]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <ProviderLogo provider={item.provider} size={12} />
            <span className="font-sans">{getProviderLabel(item.provider)}</span>
          </span>
          <span>·</span>
          <span>
            {formatBytes(item.transferredBytes)} / {formatBytes(item.fileSizeBytes)} ({pct}%)
          </span>
        </div>

        <div>
          {item.status === 'active'
            ? `${formatSpeed(item.speedBytesPerSec)} · ${formatEta(item.etaSeconds)}`
            : item.status === 'completed'
              ? 'Finished'
              : item.status === 'paused'
                ? 'Suspended'
                : '—'}
        </div>
      </div>

      {item.errorMessage && (
        <p className="text-xs text-red-600 dark:text-red-400">{item.errorMessage}</p>
      )}
    </div>
  );
};
