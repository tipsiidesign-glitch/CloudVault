import React, { useCallback, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { RefreshCw } from 'lucide-react';

interface LocalDriveStatus {
  mounted: boolean;
  driveLetter: string | null;
  defaultDriveLetter: string;
  backingDirectory: string;
  availableDriveLetters: string[];
  lastError: string | null;
}

const initialStatus: LocalDriveStatus = {
  mounted: false,
  driveLetter: null,
  defaultDriveLetter: 'Z:',
  backingDirectory: 'D:\\CloudVault\\data\\virtual-drive',
  availableDriveLetters: [],
  lastError: null,
};

export const NativeVirtualDrive: React.FC = () => {
  const [status, setStatus] = useState(initialStatus);
  const [selectedLetter, setSelectedLetter] = useState('Z:');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    try {
      const current = await invoke<LocalDriveStatus>('get_local_drive_status');
      setStatus(current);
      setError(null);
      if (current.availableDriveLetters.includes('Z:')) setSelectedLetter('Z:');
      else if (current.availableDriveLetters[0]) setSelectedLetter(current.availableDriveLetters[0]);
    } catch (reason) {
      setError(String(reason));
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const current = status.mounted
        ? await invoke<LocalDriveStatus>('unmount_local_drive')
        : await invoke<LocalDriveStatus>('mount_local_drive', { driveLetter: selectedLetter });
      setStatus(current);
    } catch (reason) {
      await refresh();
      setError(String(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-5 py-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--cv-text)]">Local Windows virtual drive</h2>
          <p className="mt-1 text-xs text-[var(--cv-text-muted)]" aria-live="polite">
            {status.mounted ? `Mounted at ${status.driveLetter}` : `Unmounted · default ${status.defaultDriveLetter}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!status.mounted && (
            <select
              aria-label="Virtual drive letter"
              className="rounded-md border border-[var(--cv-border)] bg-[var(--cv-bg)] px-2 py-1.5 text-sm text-[var(--cv-text)]"
              value={selectedLetter}
              onChange={(event) => setSelectedLetter(event.target.value)}
              disabled={busy}
            >
              {[selectedLetter, ...status.availableDriveLetters]
                .filter((letter, index, letters) => letters.indexOf(letter) === index)
                .map((letter) => <option key={letter} value={letter}>{letter}</option>)}
            </select>
          )}
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy || (!status.mounted && status.availableDriveLetters.length === 0)}
            className="rounded-md bg-[var(--cv-accent)] px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? 'Working…' : status.mounted ? 'Unmount drive' : 'Mount drive'}
          </button>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={busy}
            aria-label="Refresh virtual drive status"
            className="rounded-md border border-[var(--cv-border)] p-2 text-[var(--cv-text-secondary)] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="text-xs text-[var(--cv-text-muted)]">
        Backing storage: <span className="font-mono text-[var(--cv-text-secondary)]">{status.backingDirectory}</span>
      </p>
      {(error || status.lastError) && (
        <p role="alert" className="text-xs text-red-500">{error ?? status.lastError}</p>
      )}
    </section>
  );
};
