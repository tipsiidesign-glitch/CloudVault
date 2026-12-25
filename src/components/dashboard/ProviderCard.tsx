import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { CloudAccount } from '../../types';
import {
  formatGbExact,
  formatPercent,
  formatTimeAgo,
  getProviderAccent,
} from '../../utils/formatters';
import { ProgressBar } from '../ui/ProgressBar';
import { ProviderLogo } from '../ui/ProviderLogo';
import { Button } from '../ui/Button';

interface ProviderCardProps {
  account: CloudAccount;
  onManage: (account: CloudAccount) => void;
  onBrowseFiles: (account: CloudAccount) => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  account,
  onManage,
  onBrowseFiles,
}) => {
  const pct = formatPercent(account.usedBytes, account.totalBytes);
  const accent = getProviderAccent(account.provider);
  const isConnected = account.status === 'connected';

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-4 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center shrink-0">
            <ProviderLogo provider={account.provider} size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[var(--cv-text)] truncate">
              {account.providerName}
            </h3>
            <p className="text-xs text-[var(--cv-text-muted)] truncate">{account.email}</p>
          </div>
        </div>
        <span
          className={`text-xs whitespace-nowrap shrink-0 ${
            isConnected
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[var(--cv-text-muted)]'
          }`}
        >
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="font-mono tabular-nums text-[var(--cv-text)] font-medium">
            {formatGbExact(account.usedBytes)} used
          </span>
          <span className="font-mono tabular-nums text-[var(--cv-text-muted)]">
            {formatGbExact(account.totalBytes)} total · {pct}%
          </span>
        </div>
        <ProgressBar
          value={pct}
          color={accent}
          heightClass="h-1.5"
          ariaLabel={`${account.providerName} storage usage`}
        />
        <p className="text-[11px] text-[var(--cv-text-muted)]">
          {account.planLabel} · Synced {formatTimeAgo(account.lastSyncedAt)}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--cv-border)]">
        <Button variant="ghost" size="sm" onClick={() => onManage(account)}>
          Manage account
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowUpRight className="w-3.5 h-3.5" />}
          onClick={() => onBrowseFiles(account)}
        >
          Browse
        </Button>
      </div>
    </div>
  );
};
