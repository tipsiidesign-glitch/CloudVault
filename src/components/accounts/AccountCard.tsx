import React from 'react';
import { Clock, Link2, Unlink } from 'lucide-react';
import type { CloudAccount } from '../../types';
import {
  formatGbExact,
  formatPercent,
  formatTimeAgo,
  getProviderAccent,
} from '../../utils/formatters';
import { ProviderLogo } from '../ui/ProviderLogo';
import { ProgressBar } from '../ui/ProgressBar';
import { Button } from '../ui/Button';

interface AccountCardProps {
  account: CloudAccount;
  onConnect: (account: CloudAccount) => void;
  onDisconnect: (account: CloudAccount) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onConnect,
  onDisconnect,
}) => {
  const isConnected = account.status === 'connected';
  const pct = formatPercent(account.usedBytes, account.totalBytes);
  const accent = getProviderAccent(account.provider);

  const statusText =
    account.status === 'connected'
      ? 'Connected (demo)'
      : account.status === 'pending_setup'
        ? 'Integration pending'
        : 'Disconnected';

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center shrink-0">
            <ProviderLogo provider={account.provider} size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-[var(--cv-text)] truncate">
              {account.displayName}
            </h3>
            <p className="text-xs text-[var(--cv-text-muted)] truncate">
              {account.providerName} · {account.email}
            </p>
          </div>
        </div>

        <span
          className={`text-xs font-medium whitespace-nowrap shrink-0 ${
            isConnected
              ? 'text-emerald-600 dark:text-emerald-400'
              : account.status === 'pending_setup'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-[var(--cv-text-muted)]'
          }`}
        >
          {statusText}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-[var(--cv-text)] font-medium">
            {formatGbExact(account.usedBytes)} used
          </span>
          <span className="text-[var(--cv-text-muted)]">
            {formatGbExact(account.totalBytes)} total · {pct}%
          </span>
        </div>
        <ProgressBar value={pct} color={isConnected ? accent : '#6B7280'} heightClass="h-1.5" />
        <p className="text-[11px] text-[var(--cv-text-muted)]">
          {account.planLabel} · Last demo sync {formatTimeAgo(account.lastSyncedAt)}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--cv-border)]">
        <span className="text-[11px] text-[var(--cv-text-muted)]">Demo account</span>
        {isConnected ? (
          <Button
            variant="secondary"
            size="sm"
            icon={<Unlink className="w-3.5 h-3.5" />}
            onClick={() => onDisconnect(account)}
          >
            Disconnect (demo)
          </Button>
        ) : account.status === 'pending_setup' ? (
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="OAuth 2.0 integration is scheduled for Phase 2 (Tauri + Rust backend)."
            icon={<Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
            className="text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/8 disabled:opacity-90"
          >
            Integration Pending
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            icon={<Link2 className="w-3.5 h-3.5" />}
            onClick={() => onConnect(account)}
          >
            Connect (demo)
          </Button>
        )}
      </div>
    </div>
  );
};
