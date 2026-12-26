import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { APP_VERSION } from '../data/mockData';
import { useApp } from '../context/AppContext';
import type { CleanupPolicy, ThemeMode } from '../types';
import { ALL_DRIVE_LETTERS, formatGbExact } from '../utils/formatters';
import { SettingsSection } from '../components/settings/SettingsSection';
import { Toggle } from '../components/ui/Toggle';
import { Button } from '../components/ui/Button';
import { ProviderLogo } from '../components/ui/ProviderLogo';
import { NativeSystemInfo } from '../components/settings/NativeSystemInfo';

export const Settings: React.FC = () => {
  const { settings, updateSettings, resetSettings, accounts, setActivePage } = useApp();

  const themeOptions: Array<{ id: ThemeMode; label: string }> = [
    { id: 'dark', label: 'Dark' },
    { id: 'light', label: 'Light' },
    { id: 'system', label: 'System' },
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--cv-border)]">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-text-muted)]">
            Preferences persist locally in your browser via localStorage
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw className="w-3.5 h-3.5" />}
          onClick={resetSettings}
        >
          Reset defaults
        </Button>
      </div>

      {/* General */}
      <SettingsSection
        title="General"
        description="Appearance, desktop startup behavior, and notification preferences."
      >
        <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[var(--cv-text)]">Theme</p>
            <p className="text-xs text-[var(--cv-text-muted)]">Default dark interface inspired by Windows 11 and Linear.</p>
          </div>
          <div className="inline-flex items-center p-0.5 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)]">
            {themeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSettings({ theme: opt.id })}
                aria-pressed={settings.theme === opt.id}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  settings.theme === opt.id
                    ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-sm'
                    : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--cv-text)]">Launch on startup</p>
            <p className="text-xs text-[var(--cv-text-muted)]">Start CloudVault automatically when signing into Windows.</p>
          </div>
          <Toggle
            checked={settings.launchOnStartup}
            onChange={(launchOnStartup) => updateSettings({ launchOnStartup })}
            ariaLabel="Launch on startup"
          />
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--cv-text)]">Minimize to system tray</p>
            <p className="text-xs text-[var(--cv-text-muted)]">Keep virtual drives mounted when closing the main window.</p>
          </div>
          <Toggle
            checked={settings.minimizeToTray}
            onChange={(minimizeToTray) => updateSettings({ minimizeToTray })}
            ariaLabel="Minimize to system tray"
          />
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--cv-text)]">Notifications</p>
            <p className="text-xs text-[var(--cv-text-muted)]">Show inline toast feedback for drive, file, and cache actions.</p>
          </div>
          <Toggle
            checked={settings.notificationsEnabled}
            onChange={(notificationsEnabled) => updateSettings({ notificationsEnabled })}
            ariaLabel="Enable notifications"
          />
        </div>
      </SettingsSection>

      {/* Virtual Drive */}
      <SettingsSection
        title="Virtual Drive"
        description="Defaults applied to new rclone + WinFsp mount profiles in Phase 2."
      >
        <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="default-letter" className="text-sm font-medium text-[var(--cv-text)]">
              Default drive letter
            </label>
            <p className="text-xs text-[var(--cv-text-muted)]">Starting letter suggested when adding a cloud drive.</p>
          </div>
          <select
            id="default-letter"
            value={settings.defaultDriveLetter}
            onChange={(e) => updateSettings({ defaultDriveLetter: e.target.value })}
            className="h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] font-mono text-sm text-[var(--cv-text)] cursor-pointer w-24"
          >
            {ALL_DRIVE_LETTERS.map((ltr) => (
              <option key={ltr} value={ltr}>
                {ltr}
              </option>
            ))}
          </select>
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--cv-text)]">Auto-mount drives</p>
            <p className="text-xs text-[var(--cv-text-muted)]">Reconnect eligible virtual drives automatically on app launch.</p>
          </div>
          <Toggle
            checked={settings.autoMountAllDrives}
            onChange={(autoMountAllDrives) => updateSettings({ autoMountAllDrives })}
            ariaLabel="Auto-mount drives"
          />
        </div>

        <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="drive-template" className="text-sm font-medium text-[var(--cv-text)]">
              Drive naming template
            </label>
            <p className="text-xs text-[var(--cv-text-muted)]">Supports {'{Provider}'} token in Explorer volume labels.</p>
          </div>
          <input
            id="drive-template"
            type="text"
            value={settings.driveNameTemplate}
            onChange={(e) => updateSettings({ driveNameTemplate: e.target.value })}
            className="h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] font-mono text-xs text-[var(--cv-text)] w-full sm:w-64"
          />
        </div>
      </SettingsSection>

      {/* Cache */}
      <SettingsSection
        title="Cache"
        description="Local temporary storage directory, quota cap, and eviction policy."
      >
        <div className="px-4 py-3.5 space-y-1.5">
          <label htmlFor="cache-dir" className="text-sm font-medium text-[var(--cv-text)] block">
            Cache directory (demo path)
          </label>
          <input
            id="cache-dir"
            type="text"
            value={settings.cacheDirectory}
            onChange={(e) => updateSettings({ cacheDirectory: e.target.value })}
            className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] font-mono text-xs text-[var(--cv-text)]"
          />
        </div>

        <div className="px-4 py-3.5 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="settings-cache-size" className="font-medium text-[var(--cv-text)]">
              Maximum cache size
            </label>
            <span className="font-mono text-xs tabular-nums text-[var(--cv-text)] font-semibold">
              {settings.maxCacheSizeGb} GB
            </span>
          </div>
          <input
            id="settings-cache-size"
            type="range"
            min={1}
            max={100}
            value={settings.maxCacheSizeGb}
            onChange={(e) => updateSettings({ maxCacheSizeGb: Number(e.target.value) })}
            className="cv-slider"
          />
        </div>

        <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label htmlFor="settings-cleanup-policy" className="text-sm font-medium text-[var(--cv-text)]">
              Cleanup policy
            </label>
            <p className="text-xs text-[var(--cv-text-muted)]">Never removes queued pending uploads.</p>
          </div>
          <select
            id="settings-cleanup-policy"
            value={settings.cleanupPolicy}
            onChange={(e) => updateSettings({ cleanupPolicy: e.target.value as CleanupPolicy })}
            className="h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-xs text-[var(--cv-text)] cursor-pointer"
          >
            <option value="lru">Least Recently Used</option>
            <option value="inactive">Inactive file cleanup</option>
            <option value="manual">Manual only</option>
          </select>
        </div>
      </SettingsSection>

      {/* Accounts */}
      <SettingsSection
        title="Accounts"
        description="Overview of configured demo cloud provider connections."
      >
        {accounts.map((acc) => (
          <div key={acc.id} className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ProviderLogo provider={acc.provider} size={18} />
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[var(--cv-text)] truncate">{acc.displayName}</p>
                <p className="text-xs text-[var(--cv-text-muted)] truncate">{acc.email}</p>
              </div>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--cv-text-muted)] shrink-0">
              {formatGbExact(acc.usedBytes)} / {formatGbExact(acc.totalBytes)}
            </span>
          </div>
        ))}
        <div className="px-4 py-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowRight className="w-3.5 h-3.5" />}
            onClick={() => setActivePage('accounts')}
          >
            Manage connected accounts
          </Button>
        </div>
      </SettingsSection>

      {/* About */}
      <SettingsSection
        title="About"
        description="Application build details and Windows native runtime information."
      >
        <div className="px-4 py-3.5 flex items-center justify-between text-xs">
          <span className="text-[var(--cv-text-muted)]">CloudVault version</span>
          <span className="font-mono tabular-nums text-[var(--cv-text)]">v{APP_VERSION}</span>
        </div>
        <div className="px-4 py-3.5 flex items-center justify-between text-xs">
          <span className="text-[var(--cv-text-muted)]">Phase</span>
          <span className="text-[var(--cv-text)]">Phase 2.1 · Native desktop foundation</span>
        </div>
        <NativeSystemInfo />
        <div className="px-4 py-3.5 space-y-1 text-xs">
          <p className="text-[var(--cv-text-muted)]">Planned native integrations (later phases)</p>
          <p className="text-[var(--cv-text-secondary)] leading-relaxed">
            Tauri desktop shell · Rust command bridge · rclone cloud remotes · WinFsp virtual Windows drives · OAuth 2.0 PKCE for Google Drive, OneDrive, and Dropbox.
          </p>
        </div>
      </SettingsSection>
    </div>
  );
};
