import {
  INITIAL_ACCOUNTS,
  INITIAL_ACTIVITY,
  INITIAL_DRIVES,
  INITIAL_FILES,
  FILE_TYPE_DISTRIBUTION,
  STORAGE_HISTORY,
} from '../data/mockData';
import type {
  ActivityEvent,
  AuthenticationService,
  CloudAccount,
  CloudFileItem,
  CloudProviderService,
  FileTypeDistributionPoint,
  ProviderId,
  StorageHistoryPoint,
  VirtualDrive,
  VirtualDriveService,
} from '../types';
import { ALL_DRIVE_LETTERS } from '../utils/formatters';

/**
 * Phase 1 mock implementations of CloudProviderService, AuthenticationService,
 * and VirtualDriveService. All operations mutate in-memory demo state only.
 */
class MockCloudServiceImpl
  implements CloudProviderService, AuthenticationService, VirtualDriveService
{
  private accounts: CloudAccount[] = structuredClone(INITIAL_ACCOUNTS);
  private drives: VirtualDrive[] = structuredClone(INITIAL_DRIVES);
  private files: CloudFileItem[] = structuredClone(INITIAL_FILES);
  private activity: ActivityEvent[] = structuredClone(INITIAL_ACTIVITY);

  async listAccounts(): Promise<CloudAccount[]> {
    return structuredClone(this.accounts);
  }

  async listFiles(parentId: string | null): Promise<CloudFileItem[]> {
    return structuredClone(this.files.filter((item) => item.parentId === parentId));
  }

  async listAllFiles(): Promise<CloudFileItem[]> {
    return structuredClone(this.files);
  }

  async createFolder(
    parentId: string | null,
    name: string,
    provider: ProviderId,
    accountId: string
  ): Promise<CloudFileItem> {
    const parent = parentId ? this.files.find((f) => f.id === parentId) : null;
    const trimmed = name.trim();
    const folder: CloudFileItem = {
      id: `fld-${Date.now()}`,
      parentId,
      name: trimmed,
      isFolder: true,
      category: 'folder',
      sizeBytes: 0,
      modifiedAt: new Date().toISOString(),
      provider,
      accountId,
      path: `${parent ? parent.path : ''}/${trimmed}`,
      itemCount: 0,
    };
    this.files = [folder, ...this.files];
    return structuredClone(folder);
  }

  async renameItem(itemId: string, newName: string): Promise<void> {
    const trimmed = newName.trim();
    this.files = this.files.map((item) => {
      if (item.id !== itemId) return item;
      const lastSlash = item.path.lastIndexOf('/');
      const nextPath = `${item.path.slice(0, Math.max(0, lastSlash))}/${trimmed}`;
      const dotIdx = !item.isFolder ? trimmed.lastIndexOf('.') : -1;
      const nextExt = dotIdx > 0 ? trimmed.slice(dotIdx + 1).toLowerCase() : item.extension;
      return {
        ...item,
        name: trimmed,
        path: nextPath,
        extension: nextExt,
        modifiedAt: new Date().toISOString(),
      };
    });
  }

  async deleteItems(itemIds: string[]): Promise<void> {
    const toRemove = new Set(itemIds);
    // Recursively mark descendants of deleted folders.
    let changed = true;
    while (changed) {
      changed = false;
      for (const item of this.files) {
        if (item.parentId && toRemove.has(item.parentId) && !toRemove.has(item.id)) {
          toRemove.add(item.id);
          changed = true;
        }
      }
    }
    this.files = this.files.filter((item) => !toRemove.has(item.id));
  }

  async getActivityFeed(): Promise<ActivityEvent[]> {
    return structuredClone(this.activity);
  }

  async getStorageHistory(): Promise<StorageHistoryPoint[]> {
    return structuredClone(STORAGE_HISTORY);
  }

  async getFileTypeDistribution(): Promise<FileTypeDistributionPoint[]> {
    return structuredClone(FILE_TYPE_DISTRIBUTION);
  }

  async beginOAuthFlow(provider: ProviderId): Promise<{ status: 'integration_pending'; message: string }> {
    const label =
      provider === 'google_drive'
        ? 'Google Drive'
        : provider === 'onedrive'
          ? 'Microsoft OneDrive'
          : 'Dropbox';
    return {
      status: 'integration_pending',
      message: `${label} OAuth 2.0 integration is deferred to Phase 2 (Tauri + Rust backend). No real authentication request was sent.`,
    };
  }

  async disconnectAccount(accountId: string): Promise<void> {
    this.accounts = this.accounts.map((acc) =>
      acc.id === accountId ? { ...acc, status: 'disconnected' } : acc
    );
    this.drives = this.drives.map((drv) =>
      drv.accountId === accountId ? { ...drv, mountStatus: 'unmounted' } : drv
    );
  }

  async refreshSession(accountId: string): Promise<CloudAccount | null> {
    const target = this.accounts.find((a) => a.id === accountId);
    if (!target) return null;
    const updated: CloudAccount = { ...target, lastSyncedAt: new Date().toISOString() };
    this.accounts = this.accounts.map((a) => (a.id === accountId ? updated : a));
    return structuredClone(updated);
  }

  async listDrives(): Promise<VirtualDrive[]> {
    return structuredClone(this.drives);
  }

  async mountDrive(driveId: string): Promise<VirtualDrive> {
    let result: VirtualDrive | undefined;
    this.drives = this.drives.map((drv) => {
      if (drv.id !== driveId) return drv;
      result = { ...drv, mountStatus: 'mounted' };
      return result;
    });
    if (!result) throw new Error(`Drive ${driveId} not found`);
    return structuredClone(result);
  }

  async unmountDrive(driveId: string): Promise<VirtualDrive> {
    let result: VirtualDrive | undefined;
    this.drives = this.drives.map((drv) => {
      if (drv.id !== driveId) return drv;
      result = { ...drv, mountStatus: 'unmounted' };
      return result;
    });
    if (!result) throw new Error(`Drive ${driveId} not found`);
    return structuredClone(result);
  }

  async updateDriveConfig(
    driveId: string,
    patch: Partial<Pick<VirtualDrive, 'name' | 'letter' | 'autoMount' | 'readOnly' | 'cacheMode'>>
  ): Promise<VirtualDrive> {
    let result: VirtualDrive | undefined;
    this.drives = this.drives.map((drv) => {
      if (drv.id !== driveId) return drv;
      const nextName = patch.name ?? drv.name;
      const nextLetter = patch.letter ?? drv.letter;
      result = {
        ...drv,
        ...patch,
        winfspLabel: `${nextName} (${nextLetter})`,
      };
      return result;
    });
    if (!result) throw new Error(`Drive ${driveId} not found`);
    return structuredClone(result);
  }

  getAvailableDriveLetters(currentDriveId?: string): string[] {
    const taken = new Set(
      this.drives.filter((d) => d.id !== currentDriveId).map((d) => d.letter)
    );
    return ALL_DRIVE_LETTERS.filter((letter) => !taken.has(letter));
  }
}

export const mockCloudService = new MockCloudServiceImpl();
