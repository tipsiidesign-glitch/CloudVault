import React, { useState } from 'react';
import { Info, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CloudAccount, ProviderId } from '../types';
import { AccountCard } from '../components/accounts/AccountCard';
import { IntegrationNoticeModal } from '../components/accounts/IntegrationNoticeModal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Button } from '../components/ui/Button';

export const ConnectedAccounts: React.FC = () => {
  const { accounts, disconnectAccount, reconnectDemoAccount, pushToast } = useApp();
  const [noticeProvider, setNoticeProvider] = useState<ProviderId | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState<CloudAccount | null>(null);

  const handleConnect = async (account: CloudAccount) => {
    try {
      await reconnectDemoAccount(account.id);
      setNoticeProvider(account.provider);
    } catch {
      pushToast(
        'Could not update demo account',
        'An unexpected error occurred while updating local account state.',
        'error'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            Connected Accounts
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-text-muted)]">
            Manage Google Drive, Microsoft OneDrive, and Dropbox accounts · Multiple demo accounts shown
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => setNoticeProvider('google_drive')}
        >
          Link provider (demo)
        </Button>
      </div>

      <div className="rounded-lg border border-amber-500/25 bg-amber-500/6 px-4 py-3 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          All accounts listed below are illustrative demo entries. OAuth 2.0 authentication and live API tokens are intentionally excluded from Phase 1 and will be handled by the Rust/Tauri backend in Phase 2.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {accounts.map((account) => (
          <AccountCard
            key={account.id}
            account={account}
            onConnect={handleConnect}
            onDisconnect={(acc) => setConfirmDisconnect(acc)}
          />
        ))}
      </div>

      <IntegrationNoticeModal
        provider={noticeProvider}
        onClose={() => setNoticeProvider(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmDisconnect)}
        onClose={() => setConfirmDisconnect(null)}
        onConfirm={async () => {
          if (confirmDisconnect) {
            await disconnectAccount(confirmDisconnect.id);
          }
        }}
        title={confirmDisconnect ? `Disconnect ${confirmDisconnect.displayName}?` : 'Disconnect account?'}
        description="This updates local demo state only and sets any associated virtual drives to unmounted."
        confirmLabel="Disconnect (demo)"
        destructive
      />
    </div>
  );
};
