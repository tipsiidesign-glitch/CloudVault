import React from 'react';
import { FolderOpen, HardDrive } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { OverviewKpiGrid } from '../components/dashboard/OverviewKpiGrid';
import { ProviderCard } from '../components/dashboard/ProviderCard';
import { StorageDistributionCard } from '../components/dashboard/StorageDistributionCard';
import { RecentFilesList } from '../components/dashboard/RecentFilesList';
import { ActiveTransfersCompact } from '../components/dashboard/ActiveTransfersCompact';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';

export const Overview: React.FC = () => {
  const {
    accounts,
    drives,
    files,
    transfers,
    activity,
    setActivePage,
    setSelectedFileProviderFilter,
    pauseTransfer,
    resumeTransfer,
  } = useApp();

  const primaryAccounts = accounts.filter((a) => a.isPrimary);
  const mountedCount = drives.filter((d) => d.mountStatus === 'mounted').length;
  const activeTransfers = transfers.filter((t) => t.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Header & quick actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            Welcome back
          </h1>
          <p className="text-sm text-[var(--cv-text-muted)] tabular-nums">
            {mountedCount} of {drives.length} virtual drives mounted (DEMO) · {activeTransfers} active{' '}
            {activeTransfers === 1 ? 'transfer' : 'transfers'} (demo) · Local demo data
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            icon={<HardDrive className="w-3.5 h-3.5" />}
            onClick={() => setActivePage('drives')}
          >
            Manage drives
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<FolderOpen className="w-3.5 h-3.5" />}
            onClick={() => {
              setSelectedFileProviderFilter('all');
              setActivePage('files');
            }}
          >
            Browse files
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <OverviewKpiGrid accounts={accounts} />

      {/* Provider cards */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--cv-text)]">Cloud providers</h2>
          <button
            type="button"
            onClick={() => setActivePage('accounts')}
            className="text-xs text-[var(--cv-accent)] hover:underline cursor-pointer whitespace-nowrap"
          >
            View all accounts
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {primaryAccounts.map((account) => (
            <ProviderCard
              key={account.id}
              account={account}
              onManage={() => setActivePage('accounts')}
              onBrowseFiles={(acc) => {
                setSelectedFileProviderFilter(acc.provider);
                setActivePage('files');
              }}
            />
          ))}
        </div>
      </section>

      {/* Distribution + Active transfers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <StorageDistributionCard accounts={accounts} />
        <ActiveTransfersCompact
          transfers={transfers}
          onPause={pauseTransfer}
          onResume={resumeTransfer}
          onViewAll={() => setActivePage('transfers')}
        />
      </div>

      {/* Recent files + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentFilesList
          files={files}
          onViewAll={() => {
            setSelectedFileProviderFilter('all');
            setActivePage('files');
          }}
        />
        <ActivityFeed events={activity} />
      </div>
    </div>
  );
};
