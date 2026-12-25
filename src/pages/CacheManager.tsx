import React, { useState } from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBytes, formatRelativeDate } from '../utils/formatters';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { CacheBreakdownCard } from '../components/cache/CacheBreakdownCard';
import { CacheSettingsPanel } from '../components/cache/CacheSettingsPanel';

export const CacheManager: React.FC = () => {
  const { cacheState, updateCacheSettings, purgeSafeCache } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const safeClearableBytes =
    cacheState.readCacheBytes + Math.floor(cacheState.metadataCacheBytes * 0.7);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            Cache Manager
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-text-muted)]">
            Temporary local storage used for fast cloud file operations · Demo data
          </p>
        </div>

        <Button
          variant="danger"
          size="sm"
          disabled={safeClearableBytes <= 0}
          icon={<Trash2 className="w-3.5 h-3.5" />}
          onClick={() => setConfirmOpen(true)}
        >
          Clear safe cache · Demo ({formatBytes(safeClearableBytes)})
        </Button>
      </div>

      {/* Explicit pending-upload safety warning */}
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 px-4 py-3 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed space-y-1">
          <p className="font-semibold">Pending uploads are strictly protected and never removed.</p>
          <p className="tabular-nums">
            {cacheState.pendingUploadCount} queued demo uploads ({formatBytes(cacheState.pendingUploadBytes)}) inside the write cache will remain untouched during manual or automatic cleanup.
          </p>
        </div>
      </div>

      <CacheBreakdownCard cacheState={cacheState} />

      <CacheSettingsPanel cacheState={cacheState} onUpdate={updateCacheSettings} />

      <p className="text-xs text-[var(--cv-text-muted)]">
        Last demo cleanup: {formatRelativeDate(cacheState.lastCleanupAt)}. Cache metrics and cleanup actions in Phase 1 operate solely on in-memory demo state and do not touch your Windows disk.
      </p>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={purgeSafeCache}
        title="Clear local read and metadata cache?"
        description={`This demo action will reclaim approximately ${formatBytes(safeClearableBytes)} from read and metadata caches.`}
        warningText={`Pending uploads (${formatBytes(cacheState.pendingUploadBytes)} across ${cacheState.pendingUploadCount} items) will NOT be deleted.`}
        confirmLabel="Clear safe cache (demo)"
        destructive
      />
    </div>
  );
};
