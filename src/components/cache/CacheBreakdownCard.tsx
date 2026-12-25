import React from 'react';
import type { CacheState } from '../../types';
import { GB, formatBytes, formatPercent } from '../../utils/formatters';

interface CacheBreakdownCardProps {
  cacheState: CacheState;
}

export const CacheBreakdownCard: React.FC<CacheBreakdownCardProps> = ({ cacheState }) => {
  const maxBytes = cacheState.maxCapacityGb * GB;
  const usedBytes =
    cacheState.readCacheBytes + cacheState.writeCacheBytes + cacheState.metadataCacheBytes;
  const freeBytes = Math.max(0, maxBytes - usedBytes);
  const usedPct = formatPercent(usedBytes, maxBytes);

  const segments = [
    { label: 'Read cache', bytes: cacheState.readCacheBytes, color: '#3B82F6', note: 'Frequently opened files' },
    { label: 'Write cache', bytes: cacheState.writeCacheBytes, color: '#F59E0B', note: `Includes ${formatBytes(cacheState.pendingUploadBytes)} pending uploads` },
    { label: 'Metadata cache', bytes: cacheState.metadataCacheBytes, color: '#8B5CF6', note: 'Directory trees & thumbnails' },
  ];

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--cv-text)]">Local cache allocation (demo)</h2>
          <p className="text-xs text-[var(--cv-text-muted)] font-mono mt-0.5 break-all">
            {cacheState.directory}
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-[var(--cv-text-secondary)] shrink-0">
          {formatBytes(usedBytes)} / {cacheState.maxCapacityGb} GB ({usedPct}%)
        </div>
      </div>

      {/* Multi-segment bar */}
      <div className="h-3 w-full rounded-full overflow-hidden bg-[var(--cv-border)] flex">
        {segments.map((seg) => {
          const widthPct = maxBytes > 0 ? Math.min(100, (seg.bytes / maxBytes) * 100) : 0;
          return (
            <div
              key={seg.label}
              style={{ width: `${widthPct}%`, backgroundColor: seg.color }}
              className="h-full transition-[width] duration-200"
              title={`${seg.label}: ${formatBytes(seg.bytes)}`}
            />
          );
        })}
      </div>

      {/* Breakdown grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
        {segments.map((seg) => (
          <div key={seg.label} className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[var(--cv-text-muted)]">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span>{seg.label}</span>
            </div>
            <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cv-text)]">
              {formatBytes(seg.bytes)}
            </p>
            <p className="text-[11px] text-[var(--cv-text-muted)]">{seg.note}</p>
          </div>
        ))}

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[var(--cv-text-muted)]">
            <span
              className="w-2.5 h-2.5 rounded-sm bg-[var(--cv-border-strong)] shrink-0"
              aria-hidden="true"
            />
            <span>Free cache space</span>
          </div>
          <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cv-text)]">
            {formatBytes(freeBytes)}
          </p>
          <p className="text-[11px] text-[var(--cv-text-muted)]">Available before eviction</p>
        </div>
      </div>
    </div>
  );
};
