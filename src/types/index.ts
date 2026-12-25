export type PageId =
  | 'overview'
  | 'drives'
  | 'files'
  | 'transfers'
  | 'analytics'
  | 'cache'
  | 'accounts'
  | 'settings';

export type ProviderId = 'google_drive' | 'onedrive' | 'dropbox';

export type ConnectionStatus = 'connected' | 'disconnected' | 'attention' | 'pending_setup';

export type MountStatus = 'mounted' | 'unmounted' | 'mounting' | 'unmounting';

export type FileCategory = 'folder' | 'document' | 'image' | 'video' | 'archive' | 'code' | 'audio' | 'other';

export type TransferDirection = 'upload' | 'download';

export type TransferStatus = 'active' | 'paused' | 'completed' | 'failed' | 'cancelled';

export type CleanupPolicy = 'lru' | 'inactive' | 'manual';

export type ThemeMode = 'dark' | 'light' | 'system';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface CloudAccount {
  id: string;
  provider: ProviderId;
  providerName: string;
  displayName: string;
  email: string;
  status: ConnectionStatus;
  usedBytes: number;
  totalBytes: number;
  planLabel: string;
  lastSyncedAt: string;
  isPrimary?: boolean;
  isDemo: true;
}

export interface VirtualDrive {
  id: string;
  accountId: string;
  name: string;
  letter: string; // e.g. 'G:'
  provider: ProviderId;
  accountEmail: string;
  usedBytes: number;
  totalBytes: number;
  mountStatus: MountStatus;
  autoMount: boolean;
  readOnly: boolean;
  cacheMode: 'full' | 'writes' | 'minimal';
  rcloneRemoteName: string; // reserved for future Rust/rclone backend
  winfspLabel: string; // reserved for future WinFsp backend
}

export interface CloudFileItem {
  id: string;
  parentId: string | null;
  name: string;
  isFolder: boolean;
  category: FileCategory;
  extension?: string;
  sizeBytes: number;
  modifiedAt: string;
  provider: ProviderId;
  accountId: string;
  path: string;
  cachedLocally?: boolean;
  mimeType?: string;
  itemCount?: number;
}

export interface TransferItem {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  transferredBytes: number;
  direction: TransferDirection;
  status: TransferStatus;
  source: string;
  destination: string;
  provider: ProviderId;
  speedBytesPerSec: number;
  etaSeconds: number | null;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  provider?: ProviderId;
  kind: 'sync' | 'upload' | 'download' | 'drive' | 'cache' | 'account';
}

export interface CacheState {
  directory: string;
  maxCapacityGb: number;
  readCacheBytes: number;
  writeCacheBytes: number;
  metadataCacheBytes: number;
  pendingUploadBytes: number;
  pendingUploadCount: number;
  autoCleanup: boolean;
  cleanupPolicy: CleanupPolicy;
  inactiveDaysThreshold: number;
  lastCleanupAt: string;
}

export interface StorageHistoryPoint {
  month: string;
  googleDriveGb: number;
  oneDriveGb: number;
  dropboxGb: number;
  totalGb: number;
}

export interface FileTypeDistributionPoint {
  category: string;
  sizeGb: number;
  fileCount: number;
  color: string;
}

export interface AppSettings {
  theme: ThemeMode;
  launchOnStartup: boolean;
  minimizeToTray: boolean;
  notificationsEnabled: boolean;
  transferCompleteSound: boolean;
  defaultDriveLetter: string;
  autoMountAllDrives: boolean;
  driveNameTemplate: string;
  cacheDirectory: string;
  maxCacheSizeGb: number;
  cleanupPolicy: CleanupPolicy;
  autoCleanup: boolean;
  inactiveDaysThreshold: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

/* ============================================================================
 * Future Native Integration Interfaces (Tauri + Rust + rclone + WinFsp)
 * Phase 1 uses mock implementations under src/services/*.ts.
 * Phase 2 can swap these with Tauri `invoke()` command bindings without
 * rewriting UI components.
 * ========================================================================== */

export interface CloudProviderService {
  listAccounts(): Promise<CloudAccount[]>;
  listFiles(parentId: string | null): Promise<CloudFileItem[]>;
  createFolder(parentId: string | null, name: string, provider: ProviderId, accountId: string): Promise<CloudFileItem>;
  renameItem(itemId: string, newName: string): Promise<void>;
  deleteItems(itemIds: string[]): Promise<void>;
  getActivityFeed(): Promise<ActivityEvent[]>;
  getStorageHistory(): Promise<StorageHistoryPoint[]>;
  getFileTypeDistribution(): Promise<FileTypeDistributionPoint[]>;
}

export interface AuthenticationService {
  /** Phase 2: Launches system browser OAuth 2.0 PKCE flow via Rust backend. */
  beginOAuthFlow(provider: ProviderId): Promise<{ status: 'integration_pending'; message: string }>;
  disconnectAccount(accountId: string): Promise<void>;
  refreshSession(accountId: string): Promise<CloudAccount | null>;
}

export interface VirtualDriveService {
  listDrives(): Promise<VirtualDrive[]>;
  mountDrive(driveId: string): Promise<VirtualDrive>;
  unmountDrive(driveId: string): Promise<VirtualDrive>;
  updateDriveConfig(
    driveId: string,
    patch: Partial<Pick<VirtualDrive, 'name' | 'letter' | 'autoMount' | 'readOnly' | 'cacheMode'>>
  ): Promise<VirtualDrive>;
  getAvailableDriveLetters(currentDriveId?: string): string[];
}

export interface TransferService {
  listTransfers(): Promise<TransferItem[]>;
  pauseTransfer(transferId: string): Promise<void>;
  resumeTransfer(transferId: string): Promise<void>;
  cancelTransfer(transferId: string): Promise<void>;
  retryTransfer(transferId: string): Promise<void>;
  clearCompleted(): Promise<void>;
}

export interface CacheService {
  getCacheState(): Promise<CacheState>;
  updateCacheSettings(
    patch: Partial<Pick<CacheState, 'maxCapacityGb' | 'autoCleanup' | 'cleanupPolicy' | 'inactiveDaysThreshold' | 'directory'>>
  ): Promise<CacheState>;
  purgeSafeCache(): Promise<{ freedBytes: number; retainedPendingBytes: number; nextState: CacheState }>;
}
