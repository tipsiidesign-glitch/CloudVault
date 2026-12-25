import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VirtualDrive } from '../types';
import { DriveCard } from '../components/storage/DriveCard';
import { DriveConfigModal } from '../components/storage/DriveConfigModal';

export const MyCloudDrives: React.FC = () => {
  const {
    drives,
    mountDrive,
    unmountDrive,
    updateDriveConfig,
    getAvailableDriveLetters,
  } = useApp();

  const [configuring, setConfiguring] = useState<VirtualDrive | null>(null);
  const mountedCount = drives.filter((d) => d.mountStatus === 'mounted').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            My Cloud Drives
          </h1>
          <p className="text-sm text-[var(--cv-text-muted)] tabular-nums">
            {mountedCount} mounted (DEMO) · {drives.length - mountedCount} unmounted · Simulated state only
          </p>
        </div>
      </div>

      {/* Explicit Demo Mode notice */}
      <div className="rounded-lg border border-amber-500/25 bg-amber-500/6 px-4 py-3 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          <span className="font-semibold">Demo mode:</span> Mount, unmount, and drive-letter controls update local interface state only. No Windows filesystem drives are created in Phase 1. Native virtual drive mounting via rclone and WinFsp will be connected in Phase 2.
        </p>
      </div>

      {/* Drive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {drives.map((drive) => (
          <DriveCard
            key={drive.id}
            drive={drive}
            availableLetters={getAvailableDriveLetters(drive.id)}
            onMount={mountDrive}
            onUnmount={unmountDrive}
            onConfigure={(d) => setConfiguring(d)}
            onChangeLetter={(id, letter) => updateDriveConfig(id, { letter })}
            onToggleAutoMount={(id, autoMount) => updateDriveConfig(id, { autoMount })}
          />
        ))}
      </div>

      {/* Architecture note */}
      <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-5 py-4">
        <h2 className="text-sm font-semibold text-[var(--cv-text)]">Mount architecture preview</h2>
        <p className="mt-1 text-xs text-[var(--cv-text-muted)] leading-relaxed max-w-3xl">
          Each drive profile stores its target Windows drive letter, VFS cache strategy, auto-mount preference, and future remote identifier (<span className="font-mono text-[var(--cv-text-secondary)]">VirtualDriveService</span>) so it can bind directly to Tauri Rust commands, rclone remotes, and WinFsp without modifying this interface.
        </p>
      </div>

      <DriveConfigModal
        drive={configuring}
        availableLetters={configuring ? getAvailableDriveLetters(configuring.id) : []}
        onClose={() => setConfiguring(null)}
        onSave={updateDriveConfig}
      />
    </div>
  );
};
