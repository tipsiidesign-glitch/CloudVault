import React from 'react';
import { HardDrive, Power, Settings2 } from 'lucide-react';
import type { VirtualDrive } from '../../types';
import { formatGbExact, formatPercent, getProviderAccent, getProviderLabel } from '../../utils/formatters';
import { ProgressBar } from '../ui/ProgressBar';
import { ProviderLogo } from '../ui/ProviderLogo';
import { Button } from '../ui/Button';
import { Toggle } from '../ui/Toggle';

interface DriveCardProps {
  drive: VirtualDrive;
  availableLetters: string[];
  onMount: (id: string) => void;
  onUnmount: (id: string) => void;
  onConfigure: (drive: VirtualDrive) => void;
  onChangeLetter: (id: string, letter: string) => void;
  onToggleAutoMount: (id: string, next: boolean) => void;
}

export const DriveCard: React.FC<DriveCardProps> = ({
  drive,
  availableLetters,
  onMount,
  onUnmount,
  onConfigure,
  onChangeLetter,
  onToggleAutoMount,
}) => {
  const isMounted = drive.mountStatus === 'mounted';
  const isBusy = drive.mountStatus === 'mounting' || drive.mountStatus === 'unmounting';
  const pct = formatPercent(drive.usedBytes, drive.totalBytes);
  const accent = getProviderAccent(drive.provider);

  const statusText =
    drive.mountStatus === 'mounted'
      ? 'Mounted · DEMO'
      : drive.mountStatus === 'mounting'
        ? 'Mounting (demo)...'
        : drive.mountStatus === 'unmounting'
          ? 'Unmounting (demo)...'
          : 'Unmounted · DEMO';

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center shrink-0 relative">
            <HardDrive className="w-5 h-5 text-[var(--cv-text-secondary)]" />
            <span className="absolute -bottom-1 -right-1 font-mono text-[10px] font-semibold px-1 rounded bg-[var(--cv-surface)] border border-[var(--cv-border)] text-[var(--cv-text)]">
              {drive.letter}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-[var(--cv-text)] truncate">
              {drive.name} ({drive.letter})
            </h3>
            <p className="text-xs text-[var(--cv-text-muted)] truncate">
              {getProviderLabel(drive.provider)} · {drive.accountEmail}
            </p>
          </div>
        </div>
        <span
          className={`text-xs font-medium whitespace-nowrap shrink-0 ${
            isMounted ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--cv-text-muted)]'
          }`}
        >
          {statusText}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-[var(--cv-text)] font-medium">
            {formatGbExact(drive.usedBytes)} used
          </span>
          <span className="text-[var(--cv-text-muted)]">
            {formatGbExact(drive.totalBytes - drive.usedBytes)} free of {formatGbExact(drive.totalBytes)}
          </span>
        </div>
        <ProgressBar value={pct} color={isMounted ? accent : '#6B7280'} heightClass="h-1.5" />
        <p className="text-[11px] text-[var(--cv-text-muted)] font-mono">
          Cache: {drive.cacheMode} · Remote: {drive.rcloneRemoteName}
          {drive.readOnly ? ' · Read-only' : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--cv-border)]">
        <label className="flex items-center justify-between gap-2 text-xs text-[var(--cv-text-secondary)]">
          <span className="whitespace-nowrap">Drive letter</span>
          <select
            value={drive.letter}
            onChange={(e) => onChangeLetter(drive.id, e.target.value)}
            aria-label={`Drive letter for ${drive.name}`}
            className="h-8 px-2 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-[var(--cv-text)] font-mono text-xs cursor-pointer"
          >
            {availableLetters.map((letter) => (
              <option key={letter} value={letter}>
                {letter}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center justify-between gap-2 text-xs text-[var(--cv-text-secondary)]">
          <span className="whitespace-nowrap">Auto-mount</span>
          <Toggle
            checked={drive.autoMount}
            onChange={(next) => onToggleAutoMount(drive.id, next)}
            ariaLabel={`Auto-mount ${drive.name} on startup`}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--cv-border)]">
        <div className="flex items-center gap-1.5 text-xs text-[var(--cv-text-muted)]">
          <ProviderLogo provider={drive.provider} size={14} />
          <span>Demo simulation · WinFsp target (Phase 2)</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            icon={<Settings2 className="w-3.5 h-3.5" />}
            onClick={() => onConfigure(drive)}
          >
            Configure
          </Button>
          {isMounted ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={isBusy}
              icon={<Power className="w-3.5 h-3.5" />}
              onClick={() => onUnmount(drive.id)}
            >
              Unmount (demo)
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={isBusy}
              icon={<Power className="w-3.5 h-3.5" />}
              onClick={() => onMount(drive.id)}
            >
              Mount (demo)
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
