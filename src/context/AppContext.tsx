import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  FILE_TYPE_DISTRIBUTION,
  INITIAL_ACCOUNTS,
  INITIAL_ACTIVITY,
  INITIAL_CACHE_STATE,
  INITIAL_DRIVES,
  INITIAL_FILES,
  INITIAL_TRANSFERS,
  STORAGE_HISTORY,
} from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { mockCacheService } from '../services/mockCacheService';
import { mockCloudService } from '../services/mockCloudService';
import { mockTransferService } from '../services/mockTransferService';
import type {
  ActivityEvent,
  AppSettings,
  CacheState,
  CloudAccount,
  CloudFileItem,
  FileTypeDistributionPoint,
  PageId,
  ProviderId,
  StorageHistoryPoint,
  ToastMessage,
  ToastTone,
  TransferItem,
  VirtualDrive,
} from '../types';
import { formatBytes, getProviderLabel } from '../utils/formatters';

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean | ((prev: boolean) => boolean)) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;

  accounts: CloudAccount[];
  drives: VirtualDrive[];
  files: CloudFileItem[];
  transfers: TransferItem[];
  activity: ActivityEvent[];
  cacheState: CacheState;
  storageHistory: StorageHistoryPoint[];
  fileTypeDistribution: FileTypeDistributionPoint[];
  settings: AppSettings;

  // Navigation shortcut from provider cards into file manager
  selectedFileProviderFilter: ProviderId | 'all';
  setSelectedFileProviderFilter: (provider: ProviderId | 'all') => void;

  // Drive actions (demo only)
  mountDrive: (driveId: string) => Promise<void>;
  unmountDrive: (driveId: string) => Promise<void>;
  updateDriveConfig: (
    driveId: string,
    patch: Partial<Pick<VirtualDrive, 'name' | 'letter' | 'autoMount' | 'readOnly' | 'cacheMode'>>
  ) => Promise<void>;
  getAvailableDriveLetters: (currentDriveId?: string) => string[];

  // File manager actions (demo CRUD)
  createFolder: (parentId: string | null, name: string, provider: ProviderId) => Promise<void>;
  renameFileItem: (itemId: string, newName: string) => Promise<void>;
  deleteFileItems: (itemIds: string[]) => Promise<void>;

  // Transfer actions (demo only)
  pauseTransfer: (id: string) => Promise<void>;
  resumeTransfer: (id: string) => Promise<void>;
  cancelTransfer: (id: string) => Promise<void>;
  retryTransfer: (id: string) => Promise<void>;
  clearCompletedTransfers: () => Promise<void>;

  // Cache actions (demo only)
  updateCacheSettings: (
    patch: Partial<Pick<CacheState, 'maxCapacityGb' | 'autoCleanup' | 'cleanupPolicy' | 'inactiveDaysThreshold' | 'directory'>>
  ) => Promise<void>;
  purgeSafeCache: () => Promise<void>;

  // Account actions (no real OAuth)
  disconnectAccount: (accountId: string) => Promise<void>;
  reconnectDemoAccount: (accountId: string) => Promise<void>;
  refreshDemoSync: (accountId?: string) => void;

  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>(
    'cloudvault.sidebarCollapsed',
    false
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedFileProviderFilter, setSelectedFileProviderFilter] = useState<ProviderId | 'all'>('all');

  const [settings, setSettings] = useLocalStorage<AppSettings>(
    'cloudvault.settings',
    DEFAULT_SETTINGS
  );

  const [accounts, setAccounts] = useState<CloudAccount[]>(INITIAL_ACCOUNTS);
  const [drives, setDrives] = useState<VirtualDrive[]>(INITIAL_DRIVES);
  const [files, setFiles] = useState<CloudFileItem[]>(INITIAL_FILES);
  const [transfers, setTransfers] = useState<TransferItem[]>(INITIAL_TRANSFERS);
  const [activity, setActivity] = useState<ActivityEvent[]>(INITIAL_ACTIVITY);
  const sanitizedCacheDir = /\\Users\\/i.test(settings.cacheDirectory)
    ? DEFAULT_SETTINGS.cacheDirectory
    : settings.cacheDirectory;

  const [cacheState, setCacheState] = useState<CacheState>({
    ...INITIAL_CACHE_STATE,
    directory: sanitizedCacheDir,
    maxCapacityGb: settings.maxCacheSizeGb,
    cleanupPolicy: settings.cleanupPolicy,
    autoCleanup: settings.autoCleanup,
    inactiveDaysThreshold: settings.inactiveDaysThreshold,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const activeTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = activeTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.length = 0;
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastTone = 'info') => {
      if (!settings.notificationsEnabled && tone === 'info') return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [settings.notificationsEnabled]
  );

  const appendActivity = useCallback(
    (entry: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
      setActivity((prev) => [
        {
          ...entry,
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
    },
    []
  );

  // Sync theme mode with document root (.dark class for Tailwind v4 custom-variant)
  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldUseDark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldUseDark);
    };
    applyTheme();
    if (settings.theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Subtle demo transfer progress ticker for active transfers (stays clearly simulated)
  useEffect(() => {
    const hasActive = transfers.some((t) => t.status === 'active');
    if (!hasActive) return;

    const timer = window.setInterval(() => {
      setTransfers((prev) =>
        prev.map((item) => {
          if (item.status !== 'active') return item;
          const nextTransferred = Math.min(
            item.fileSizeBytes,
            item.transferredBytes + item.speedBytesPerSec * 1.15
          );
          if (nextTransferred >= item.fileSizeBytes) {
            return {
              ...item,
              transferredBytes: item.fileSizeBytes,
              status: 'completed',
              speedBytesPerSec: 0,
              etaSeconds: 0,
              completedAt: new Date().toISOString(),
            };
          }
          const remaining = item.fileSizeBytes - nextTransferred;
          return {
            ...item,
            transferredBytes: nextTransferred,
            etaSeconds: Math.max(1, Math.round(remaining / Math.max(1, item.speedBytesPerSec))),
          };
        })
      );
    }, 1500);

    return () => window.clearInterval(timer);
  }, [transfers]);

  const mountDrive = useCallback(
    async (driveId: string) => {
      setDrives((prev) =>
        prev.map((d) => (d.id === driveId ? { ...d, mountStatus: 'mounting' } : d))
      );
      const timerId = window.setTimeout(() => {
        activeTimersRef.current = activeTimersRef.current.filter((id) => id !== timerId);
        void (async () => {
          try {
            const updated = await mockCloudService.mountDrive(driveId);
            setDrives((prev) => prev.map((d) => (d.id === driveId ? updated : d)));
            appendActivity({
              title: `Virtual drive mounted (demo)`,
              detail: `${updated.name} (${updated.letter}) toggled to mounted state.`,
              provider: updated.provider,
              kind: 'drive',
            });
            pushToast(
              `Mounted ${updated.name} (${updated.letter}) — DEMO`,
              'Simulated only — no Windows drive letter was created.',
              'success'
            );
          } catch (err) {
            setDrives((prev) =>
              prev.map((d) => (d.id === driveId ? { ...d, mountStatus: 'unmounted' } : d))
            );
            pushToast(
              'Demo mount failed',
              err instanceof Error ? err.message : 'Unable to update virtual drive state.',
              'error'
            );
          }
        })();
      }, 320);
      activeTimersRef.current.push(timerId);
    },
    [appendActivity, pushToast]
  );

  const unmountDrive = useCallback(
    async (driveId: string) => {
      setDrives((prev) =>
        prev.map((d) => (d.id === driveId ? { ...d, mountStatus: 'unmounting' } : d))
      );
      const timerId = window.setTimeout(() => {
        activeTimersRef.current = activeTimersRef.current.filter((id) => id !== timerId);
        void (async () => {
          try {
            const updated = await mockCloudService.unmountDrive(driveId);
            setDrives((prev) => prev.map((d) => (d.id === driveId ? updated : d)));
            appendActivity({
              title: `Virtual drive unmounted (demo)`,
              detail: `${updated.name} (${updated.letter}) set to unmounted state.`,
              provider: updated.provider,
              kind: 'drive',
            });
            pushToast(
              `Unmounted ${updated.name} (${updated.letter}) — DEMO`,
              'Simulated drive state updated locally.',
              'info'
            );
          } catch (err) {
            setDrives((prev) =>
              prev.map((d) => (d.id === driveId ? { ...d, mountStatus: 'mounted' } : d))
            );
            pushToast(
              'Demo unmount failed',
              err instanceof Error ? err.message : 'Unable to update virtual drive state.',
              'error'
            );
          }
        })();
      }, 260);
      activeTimersRef.current.push(timerId);
    },
    [appendActivity, pushToast]
  );

  const updateDriveConfig = useCallback(
    async (
      driveId: string,
      patch: Partial<Pick<VirtualDrive, 'name' | 'letter' | 'autoMount' | 'readOnly' | 'cacheMode'>>
    ) => {
      try {
        const updated = await mockCloudService.updateDriveConfig(driveId, patch);
        setDrives((prev) => prev.map((d) => (d.id === driveId ? updated : d)));
        pushToast(
          'Drive configuration saved (demo)',
          `${updated.name} (${updated.letter}) preferences updated in demo state.`,
          'success'
        );
      } catch (err) {
        pushToast(
          'Could not save drive config',
          err instanceof Error ? err.message : 'Unable to update demo drive configuration.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const getAvailableDriveLetters = useCallback(
    (currentDriveId?: string) => {
      const taken = new Set(
        drives.filter((d) => d.id !== currentDriveId).map((d) => d.letter)
      );
      return ['G:', 'H:', 'I:', 'J:', 'K:', 'L:', 'M:', 'N:', 'O:', 'P:', 'Q:', 'R:', 'S:', 'T:', 'U:', 'V:', 'W:', 'X:', 'Y:', 'Z:'].filter(
        (letter) => !taken.has(letter)
      );
    },
    [drives]
  );

  const createFolder = useCallback(
    async (parentId: string | null, name: string, provider: ProviderId) => {
      try {
        const account = accounts.find((a) => a.provider === provider && a.status === 'connected') ?? accounts[0];
        if (!account) {
          pushToast('No demo account available', 'Add or restore a demo account first.', 'error');
          return;
        }
        const created = await mockCloudService.createFolder(parentId, name, provider, account.id);
        setFiles((prev) => [created, ...prev]);
        appendActivity({
          title: `Folder created (demo)`,
          detail: `${created.path} on ${getProviderLabel(provider)}.`,
          provider,
          kind: 'sync',
        });
        pushToast(
          `Created "${created.name}" (demo)`,
          `Added to ${getProviderLabel(provider)} local demo directory only.`,
          'success'
        );
      } catch (err) {
        pushToast(
          'Could not create demo folder',
          err instanceof Error ? err.message : 'Local mock operation failed.',
          'error'
        );
      }
    },
    [accounts, appendActivity, pushToast]
  );

  const renameFileItem = useCallback(
    async (itemId: string, newName: string) => {
      try {
        await mockCloudService.renameItem(itemId, newName);
        setFiles((prev) =>
          prev.map((item) => {
            if (item.id !== itemId) return item;
            const lastSlash = item.path.lastIndexOf('/');
            const dotIdx = !item.isFolder ? newName.lastIndexOf('.') : -1;
            return {
              ...item,
              name: newName.trim(),
              path: `${item.path.slice(0, Math.max(0, lastSlash))}/${newName.trim()}`,
              extension: dotIdx > 0 ? newName.slice(dotIdx + 1).toLowerCase() : item.extension,
              modifiedAt: new Date().toISOString(),
            };
          })
        );
        pushToast('Item renamed (demo)', `Updated to "${newName.trim()}" in demo state only.`, 'success');
      } catch (err) {
        pushToast(
          'Could not rename demo item',
          err instanceof Error ? err.message : 'Local mock operation failed.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const deleteFileItems = useCallback(
    async (itemIds: string[]) => {
      try {
        await mockCloudService.deleteItems(itemIds);
        const removed = new Set(itemIds);
        setFiles((prev) => {
          let changed = true;
          while (changed) {
            changed = false;
            for (const item of prev) {
              if (item.parentId && removed.has(item.parentId) && !removed.has(item.id)) {
                removed.add(item.id);
                changed = true;
              }
            }
          }
          return prev.filter((item) => !removed.has(item.id));
        });
        appendActivity({
          title: `Removed ${itemIds.length} demo ${itemIds.length === 1 ? 'item' : 'items'}`,
          detail: 'Mock file list updated locally.',
          kind: 'sync',
        });
        pushToast(
          `Deleted ${itemIds.length} ${itemIds.length === 1 ? 'item' : 'items'} (demo)`,
          'Removed from demo file browser only.',
          'info'
        );
      } catch (err) {
        pushToast(
          'Could not delete demo items',
          err instanceof Error ? err.message : 'Local mock operation failed.',
          'error'
        );
      }
    },
    [appendActivity, pushToast]
  );

  const pauseTransfer = useCallback(
    async (id: string) => {
      try {
        await mockTransferService.pauseTransfer(id);
        setTransfers((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: 'paused', speedBytesPerSec: 0, etaSeconds: null } : t))
        );
        pushToast('Transfer paused (demo)', 'Simulated queue item suspended locally.', 'info');
      } catch (err) {
        pushToast(
          'Could not pause transfer',
          err instanceof Error ? err.message : 'Simulated queue update failed.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const resumeTransfer = useCallback(
    async (id: string) => {
      try {
        await mockTransferService.resumeTransfer(id);
        setTransfers((prev) =>
          prev.map((t) => {
            if (t.id !== id) return t;
            const speed = t.direction === 'upload' ? 16.8 * 1024 * 1024 : 29.4 * 1024 * 1024;
            const remaining = Math.max(0, t.fileSizeBytes - t.transferredBytes);
            return {
              ...t,
              status: 'active',
              speedBytesPerSec: speed,
              etaSeconds: Math.max(1, Math.round(remaining / speed)),
              errorMessage: undefined,
            };
          })
        );
        pushToast('Transfer resumed (demo)', 'Simulated progress resumed locally.', 'success');
      } catch (err) {
        pushToast(
          'Could not resume transfer',
          err instanceof Error ? err.message : 'Simulated queue update failed.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const cancelTransfer = useCallback(
    async (id: string) => {
      try {
        await mockTransferService.cancelTransfer(id);
        setTransfers((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: 'cancelled', speedBytesPerSec: 0, etaSeconds: null } : t))
        );
        pushToast('Transfer cancelled (demo)', 'Removed from simulated queue only.', 'warning');
      } catch (err) {
        pushToast(
          'Could not cancel transfer',
          err instanceof Error ? err.message : 'Simulated queue update failed.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const retryTransfer = useCallback(
    async (id: string) => {
      try {
        await mockTransferService.retryTransfer(id);
        setTransfers((prev) =>
          prev.map((t) => {
            if (t.id !== id) return t;
            const speed = t.direction === 'upload' ? 14.5 * 1024 * 1024 : 24.0 * 1024 * 1024;
            const transferred = Math.min(t.transferredBytes, t.fileSizeBytes * 0.25);
            const remaining = Math.max(0, t.fileSizeBytes - transferred);
            return {
              ...t,
              status: 'active',
              transferredBytes: transferred,
              speedBytesPerSec: speed,
              etaSeconds: Math.max(1, Math.round(remaining / speed)),
              errorMessage: undefined,
            };
          })
        );
        pushToast('Retrying transfer (demo)', 'Restarted simulated transfer locally.', 'info');
      } catch (err) {
        pushToast(
          'Could not retry transfer',
          err instanceof Error ? err.message : 'Simulated queue update failed.',
          'error'
        );
      }
    },
    [pushToast]
  );

  const clearCompletedTransfers = useCallback(async () => {
    try {
      await mockTransferService.clearCompleted();
      setTransfers((prev) => prev.filter((t) => t.status !== 'completed'));
      pushToast('Completed transfers cleared (demo)', 'Simulated queue history pruned locally.', 'info');
    } catch (err) {
      pushToast(
        'Could not clear completed transfers',
        err instanceof Error ? err.message : 'Simulated queue update failed.',
        'error'
      );
    }
  }, [pushToast]);

  const updateCacheSettings = useCallback(
    async (
      patch: Partial<
        Pick<CacheState, 'maxCapacityGb' | 'autoCleanup' | 'cleanupPolicy' | 'inactiveDaysThreshold' | 'directory'>
      >
    ) => {
      try {
        const next = await mockCacheService.updateCacheSettings(patch);
        setCacheState((prev) => ({ ...prev, ...patch, lastCleanupAt: next.lastCleanupAt }));
        setSettings((prev) => ({
          ...prev,
          ...(patch.maxCapacityGb !== undefined ? { maxCacheSizeGb: patch.maxCapacityGb } : {}),
          ...(patch.autoCleanup !== undefined ? { autoCleanup: patch.autoCleanup } : {}),
          ...(patch.cleanupPolicy !== undefined ? { cleanupPolicy: patch.cleanupPolicy } : {}),
          ...(patch.inactiveDaysThreshold !== undefined
            ? { inactiveDaysThreshold: patch.inactiveDaysThreshold }
            : {}),
          ...(patch.directory !== undefined ? { cacheDirectory: patch.directory } : {}),
        }));
      } catch (err) {
        pushToast(
          'Could not update cache preferences',
          err instanceof Error ? err.message : 'Simulated cache update failed.',
          'error'
        );
      }
    },
    [pushToast, setSettings]
  );

  const purgeSafeCache = useCallback(async () => {
    try {
      const freedBytes = cacheState.readCacheBytes + Math.floor(cacheState.metadataCacheBytes * 0.7);
      const retainedPendingBytes = cacheState.pendingUploadBytes;
      await mockCacheService.purgeSafeCache();
      setCacheState((prev) => ({
        ...prev,
        readCacheBytes: 0,
        metadataCacheBytes: Math.floor(prev.metadataCacheBytes * 0.3),
        writeCacheBytes: Math.max(prev.pendingUploadBytes, prev.writeCacheBytes),
        lastCleanupAt: new Date().toISOString(),
      }));
      appendActivity({
        title: 'Safe cache cleanup completed (demo)',
        detail: `Reclaimed ${formatBytes(freedBytes)}; preserved ${formatBytes(retainedPendingBytes)} of pending uploads.`,
        kind: 'cache',
      });
      pushToast(
        `Cleared ${formatBytes(freedBytes)} of demo cache`,
        `${formatBytes(retainedPendingBytes)} of pending uploads was protected and kept.`,
        'success'
      );
    } catch (err) {
      pushToast(
        'Demo cache cleanup failed',
        err instanceof Error ? err.message : 'Simulated cache cleanup failed.',
        'error'
      );
    }
  }, [appendActivity, cacheState, pushToast]);

  const disconnectAccount = useCallback(
    async (accountId: string) => {
      try {
        await mockCloudService.disconnectAccount(accountId);
        const target = accounts.find((a) => a.id === accountId);
        setAccounts((prev) =>
          prev.map((a) => (a.id === accountId ? { ...a, status: 'disconnected' } : a))
        );
        setDrives((prev) =>
          prev.map((d) => (d.accountId === accountId ? { ...d, mountStatus: 'unmounted' } : d))
        );
        if (target) {
          appendActivity({
            title: `Demo account disconnected`,
            detail: `${target.displayName} (${target.email}) marked disconnected.`,
            provider: target.provider,
            kind: 'account',
          });
          pushToast(
            `Disconnected ${target.displayName} (demo)`,
            'Demo state only — linked drives set to unmounted.',
            'warning'
          );
        }
      } catch (err) {
        pushToast(
          'Could not disconnect demo account',
          err instanceof Error ? err.message : 'Unable to update demo account state.',
          'error'
        );
      }
    },
    [accounts, appendActivity, pushToast]
  );

  const reconnectDemoAccount = useCallback(
    async (accountId: string) => {
      try {
        const target = accounts.find((a) => a.id === accountId);
        if (!target) {
          throw new Error('Demo account not found.');
        }
        await mockCloudService.beginOAuthFlow(target.provider);
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === accountId
              ? { ...a, status: 'pending_setup', lastSyncedAt: new Date().toISOString() }
              : a
          )
        );
        pushToast(
          `Integration pending — ${target.providerName}`,
          'Real authentication is scheduled for Phase 2 (Tauri + Rust backend).',
          'info'
        );
      } catch (err) {
        pushToast(
          'Could not update demo account',
          err instanceof Error ? err.message : 'Unable to update demo account state.',
          'error'
        );
      }
    },
    [accounts, pushToast]
  );

  const refreshDemoSync = useCallback(
    (accountId?: string) => {
      const now = new Date().toISOString();
      setAccounts((prev) =>
        prev.map((a) =>
          !accountId || a.id === accountId ? { ...a, lastSyncedAt: now } : a
        )
      );
      appendActivity({
        title: 'Metadata snapshot refreshed (demo)',
        detail: accountId ? 'Updated single demo account timestamp.' : 'Refreshed all connected demo accounts.',
        kind: 'sync',
      });
      pushToast('Demo snapshot refreshed', 'No remote cloud API requests were made.', 'info');
    },
    [appendActivity, pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      if (
        patch.cacheDirectory !== undefined ||
        patch.maxCacheSizeGb !== undefined ||
        patch.cleanupPolicy !== undefined ||
        patch.autoCleanup !== undefined ||
        patch.inactiveDaysThreshold !== undefined
      ) {
        setCacheState((prev) => ({
          ...prev,
          ...(patch.cacheDirectory !== undefined ? { directory: patch.cacheDirectory } : {}),
          ...(patch.maxCacheSizeGb !== undefined ? { maxCapacityGb: patch.maxCacheSizeGb } : {}),
          ...(patch.cleanupPolicy !== undefined ? { cleanupPolicy: patch.cleanupPolicy } : {}),
          ...(patch.autoCleanup !== undefined ? { autoCleanup: patch.autoCleanup } : {}),
          ...(patch.inactiveDaysThreshold !== undefined
            ? { inactiveDaysThreshold: patch.inactiveDaysThreshold }
            : {}),
        }));
      }
    },
    [setSettings]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setCacheState((prev) => ({
      ...prev,
      directory: DEFAULT_SETTINGS.cacheDirectory,
      maxCapacityGb: DEFAULT_SETTINGS.maxCacheSizeGb,
      cleanupPolicy: DEFAULT_SETTINGS.cleanupPolicy,
      autoCleanup: DEFAULT_SETTINGS.autoCleanup,
      inactiveDaysThreshold: DEFAULT_SETTINGS.inactiveDaysThreshold,
    }));
    pushToast('Preferences reset', 'Restored default CloudVault desktop preferences.', 'info');
  }, [pushToast, setSettings]);

  const value = useMemo<AppContextValue>(
    () => ({
      activePage,
      setActivePage,
      sidebarCollapsed,
      setSidebarCollapsed,
      mobileMenuOpen,
      setMobileMenuOpen,
      accounts,
      drives,
      files,
      transfers,
      activity,
      cacheState,
      storageHistory: STORAGE_HISTORY,
      fileTypeDistribution: FILE_TYPE_DISTRIBUTION,
      settings,
      selectedFileProviderFilter,
      setSelectedFileProviderFilter,
      mountDrive,
      unmountDrive,
      updateDriveConfig,
      getAvailableDriveLetters,
      createFolder,
      renameFileItem,
      deleteFileItems,
      pauseTransfer,
      resumeTransfer,
      cancelTransfer,
      retryTransfer,
      clearCompletedTransfers,
      updateCacheSettings,
      purgeSafeCache,
      disconnectAccount,
      reconnectDemoAccount,
      refreshDemoSync,
      updateSettings,
      resetSettings,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      activePage,
      sidebarCollapsed,
      mobileMenuOpen,
      accounts,
      drives,
      files,
      transfers,
      activity,
      cacheState,
      settings,
      selectedFileProviderFilter,
      mountDrive,
      unmountDrive,
      updateDriveConfig,
      getAvailableDriveLetters,
      createFolder,
      renameFileItem,
      deleteFileItems,
      pauseTransfer,
      resumeTransfer,
      cancelTransfer,
      retryTransfer,
      clearCompletedTransfers,
      updateCacheSettings,
      purgeSafeCache,
      disconnectAccount,
      reconnectDemoAccount,
      refreshDemoSync,
      updateSettings,
      resetSettings,
      toasts,
      pushToast,
      dismissToast,
      setSidebarCollapsed,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
