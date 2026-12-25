import React from 'react';
import type { CacheState, CleanupPolicy } from '../../types';
import { Toggle } from '../ui/Toggle';

interface CacheSettingsPanelProps {
  cacheState: CacheState;
  onUpdate: (
    patch: Partial<
      Pick<CacheState, 'maxCapacityGb' | 'autoCleanup' | 'cleanupPolicy' | 'inactiveDaysThreshold'>
    >
  ) => void;
}

export const CacheSettingsPanel: React.FC<CacheSettingsPanelProps> = ({
  cacheState,
  onUpdate,
}) => {
  const policies: Array<{ id: CleanupPolicy; title: string; description: string }> = [
    {
      id: 'lru',
      title: 'Least Recently Used (LRU)',
      description: 'Evict files that have not been opened or read the longest when approaching capacity.',
    },
    {
      id: 'inactive',
      title: 'Inactive file cleanup',
      description: 'Remove local copies of files that remain untouched beyond a chosen day threshold.',
    },
    {
      id: 'manual',
      title: 'Manual only',
      description: 'Retain cached files until you explicitly run a safe cleanup from this page.',
    },
  ];

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] divide-y divide-[var(--cv-border)]">
      {/* Slider */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <label htmlFor="cache-size-slider" className="text-sm font-semibold text-[var(--cv-text)]">
              Maximum cache size
            </label>
            <p className="text-xs text-[var(--cv-text-muted)] mt-0.5">
              Adjust local disk reservation between 1 GB and 100 GB (demo preference).
            </p>
          </div>
          <span className="font-mono text-base font-semibold tabular-nums text-[var(--cv-text)] whitespace-nowrap shrink-0">
            {cacheState.maxCapacityGb} GB
          </span>
        </div>

        <div className="pt-1 space-y-1.5">
          <input
            id="cache-size-slider"
            type="range"
            min={1}
            max={100}
            step={1}
            value={cacheState.maxCapacityGb}
            onChange={(e) => onUpdate({ maxCapacityGb: Number(e.target.value) })}
            className="cv-slider"
          />
          <div className="flex justify-between font-mono text-[11px] text-[var(--cv-text-muted)] tabular-nums">
            <span>1 GB</span>
            <span>25 GB</span>
            <span>50 GB</span>
            <span>75 GB</span>
            <span>100 GB</span>
          </div>
        </div>
      </div>

      {/* Auto cleanup */}
      <div className="p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--cv-text)]">Automatic cleanup (demo preference)</p>
          <p className="text-xs text-[var(--cv-text-muted)] mt-0.5">
            Simulated policy for evicting safe read cache entries when disk usage crosses the configured cap.
          </p>
        </div>
        <Toggle
          checked={cacheState.autoCleanup}
          onChange={(autoCleanup) => onUpdate({ autoCleanup })}
          ariaLabel="Enable automatic cache cleanup"
        />
      </div>

      {/* Cleanup policy */}
      <div className="p-5 space-y-3">
        <div>
          <p className="text-sm font-semibold text-[var(--cv-text)]">Cleanup policy (demo)</p>
          <p className="text-xs text-[var(--cv-text-muted)] mt-0.5">
            Choose how CloudVault selects local read-cache files for eviction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {policies.map((policy) => {
            const active = cacheState.cleanupPolicy === policy.id;
            return (
              <button
                key={policy.id}
                type="button"
                onClick={() => onUpdate({ cleanupPolicy: policy.id })}
                aria-pressed={active}
                className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--cv-accent)] bg-[var(--cv-accent-soft)]'
                    : 'border-[var(--cv-border)] bg-[var(--cv-canvas)] hover:border-[var(--cv-border-strong)]'
                }`}
              >
                <p className="text-[13px] font-semibold text-[var(--cv-text)]">{policy.title}</p>
                <p className="mt-1 text-xs text-[var(--cv-text-muted)] leading-relaxed">
                  {policy.description}
                </p>
              </button>
            );
          })}
        </div>

        {cacheState.cleanupPolicy === 'inactive' && (
          <div className="pt-2 flex items-center gap-3 text-xs text-[var(--cv-text-secondary)]">
            <label htmlFor="inactive-days">Remove files inactive for longer than:</label>
            <select
              id="inactive-days"
              value={cacheState.inactiveDaysThreshold}
              onChange={(e) => onUpdate({ inactiveDaysThreshold: Number(e.target.value) })}
              className="h-8 px-2.5 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] font-mono text-xs text-[var(--cv-text)] cursor-pointer"
            >
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
              <option value={60}>60 days</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
};
