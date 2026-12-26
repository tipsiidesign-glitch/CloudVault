import React, { useEffect, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';

interface SystemInfo {
  operatingSystem: string;
  architecture: string;
  appVersion: string;
}

export const NativeSystemInfo: React.FC = () => {
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const desktop = isTauri();

  useEffect(() => {
    if (!desktop) return;

    let cancelled = false;
    setLoading(true);
    invoke<SystemInfo>('get_system_info')
      .then((result) => {
        if (!cancelled) setInfo(result);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : String(cause));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [desktop]);

  return (
    <div className="px-4 py-3.5 space-y-1 text-xs" aria-live="polite">
      <p className="text-[var(--cv-text-muted)]">Native system information</p>
      {!desktop && <p className="text-[var(--cv-text-secondary)]">Available in the Tauri desktop app.</p>}
      {loading && <p className="text-[var(--cv-text-secondary)]">Loading system information…</p>}
      {info && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[var(--cv-text-secondary)]">
          <dt>Operating system</dt><dd>{info.operatingSystem}</dd>
          <dt>Architecture</dt><dd>{info.architecture}</dd>
          <dt>Application version</dt><dd>{info.appVersion}</dd>
        </dl>
      )}
      {error && <p role="alert" className="text-red-500">Could not read native system information: {error}</p>}
    </div>
  );
};
