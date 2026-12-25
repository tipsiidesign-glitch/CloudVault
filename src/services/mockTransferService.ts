import { INITIAL_TRANSFERS } from '../data/mockData';
import type { TransferItem, TransferService } from '../types';
import { MB } from '../utils/formatters';

class MockTransferServiceImpl implements TransferService {
  private transfers: TransferItem[] = structuredClone(INITIAL_TRANSFERS);

  async listTransfers(): Promise<TransferItem[]> {
    return structuredClone(this.transfers);
  }

  async pauseTransfer(transferId: string): Promise<void> {
    this.transfers = this.transfers.map((item) =>
      item.id === transferId
        ? { ...item, status: 'paused', speedBytesPerSec: 0, etaSeconds: null }
        : item
    );
  }

  async resumeTransfer(transferId: string): Promise<void> {
    this.transfers = this.transfers.map((item) => {
      if (item.id !== transferId) return item;
      const remaining = Math.max(0, item.fileSizeBytes - item.transferredBytes);
      const demoSpeed = item.direction === 'upload' ? 16.8 * MB : 29.4 * MB;
      return {
        ...item,
        status: 'active',
        speedBytesPerSec: demoSpeed,
        etaSeconds: Math.max(1, Math.round(remaining / demoSpeed)),
        errorMessage: undefined,
      };
    });
  }

  async cancelTransfer(transferId: string): Promise<void> {
    this.transfers = this.transfers.map((item) =>
      item.id === transferId
        ? { ...item, status: 'cancelled', speedBytesPerSec: 0, etaSeconds: null }
        : item
    );
  }

  async retryTransfer(transferId: string): Promise<void> {
    this.transfers = this.transfers.map((item) => {
      if (item.id !== transferId) return item;
      const demoSpeed = item.direction === 'upload' ? 14.5 * MB : 24.0 * MB;
      const transferred = Math.min(item.transferredBytes, item.fileSizeBytes * 0.25);
      const remaining = Math.max(0, item.fileSizeBytes - transferred);
      return {
        ...item,
        status: 'active',
        transferredBytes: transferred,
        speedBytesPerSec: demoSpeed,
        etaSeconds: Math.max(1, Math.round(remaining / demoSpeed)),
        errorMessage: undefined,
      };
    });
  }

  async clearCompleted(): Promise<void> {
    this.transfers = this.transfers.filter((item) => item.status !== 'completed');
  }
}

export const mockTransferService = new MockTransferServiceImpl();
