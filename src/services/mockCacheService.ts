import { INITIAL_CACHE_STATE } from '../data/mockData';
import type { CacheService, CacheState } from '../types';

class MockCacheServiceImpl implements CacheService {
  private state: CacheState = structuredClone(INITIAL_CACHE_STATE);

  async getCacheState(): Promise<CacheState> {
    return structuredClone(this.state);
  }

  async updateCacheSettings(
    patch: Partial<
      Pick<CacheState, 'maxCapacityGb' | 'autoCleanup' | 'cleanupPolicy' | 'inactiveDaysThreshold' | 'directory'>
    >
  ): Promise<CacheState> {
    this.state = {
      ...this.state,
      ...patch,
    };
    return structuredClone(this.state);
  }

  async purgeSafeCache(): Promise<{
    freedBytes: number;
    retainedPendingBytes: number;
    nextState: CacheState;
  }> {
    // Pending uploads are strictly preserved and never purged.
    const freedBytes = this.state.readCacheBytes + Math.floor(this.state.metadataCacheBytes * 0.7);
    const remainingWrite = Math.max(this.state.pendingUploadBytes, this.state.writeCacheBytes);
    this.state = {
      ...this.state,
      readCacheBytes: 0,
      metadataCacheBytes: Math.floor(this.state.metadataCacheBytes * 0.3),
      writeCacheBytes: remainingWrite,
      lastCleanupAt: new Date().toISOString(),
    };
    return {
      freedBytes,
      retainedPendingBytes: this.state.pendingUploadBytes,
      nextState: structuredClone(this.state),
    };
  }
}

export const mockCacheService = new MockCacheServiceImpl();
