import React from 'react';
import { Info } from 'lucide-react';
import { NativeVirtualDrive } from '../components/storage/NativeVirtualDrive';

export const MyCloudDrives: React.FC = () => (
  <div className="space-y-6">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
          My Cloud Drives
        </h1>
        <p className="text-sm text-[var(--cv-text-muted)]">
          Manage the local Windows virtual drive through the native WinFsp filesystem.
        </p>
      </div>
    </div>

    <NativeVirtualDrive />

    <div className="rounded-lg border border-amber-500/25 bg-amber-500/6 px-4 py-3 flex items-start gap-3">
      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
        <p className="font-semibold">Cloud providers are not connected.</p>
        <p className="mt-1">Google Drive, OneDrive, and Dropbox authentication and synchronization are not implemented.</p>
      </div>
    </div>
  </div>
);
