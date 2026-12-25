import React from 'react';
import type { CloudAccount } from '../../types';
import { formatGbExact, formatPercent } from '../../utils/formatters';

interface OverviewKpiGridProps {
  accounts: CloudAccount[];
}

export const OverviewKpiGrid: React.FC<OverviewKpiGridProps> = ({ accounts }) => {
  const connected = accounts.filter((a) => a.status === 'connected');
  const totalBytes = connected.reduce((sum, a) => sum + a.totalBytes, 0);
  const usedBytes = connected.reduce((sum, a) => sum + a.usedBytes, 0);
  const availableBytes = Math.max(0, totalBytes - usedBytes);
  const usagePct = formatPercent(usedBytes, totalBytes);

  const items = [
    {
      label: 'Total cloud storage',
      value: formatGbExact(totalBytes),
      sub: `Across ${connected.length} active demo plans`,
    },
    {
      label: 'Used storage',
      value: formatGbExact(usedBytes),
      sub: `${usagePct}% of combined quota`,
    },
    {
      label: 'Available storage',
      value: formatGbExact(availableBytes),
      sub: `${100 - usagePct}% remaining capacity`,
    },
    {
      label: 'Connected accounts',
      value: `${connected.length}`,
      sub: `${accounts.length - connected.length} unlinked · Demo data`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-3.5"
        >
          <p className="text-xs font-medium text-[var(--cv-text-muted)]">{item.label}</p>
          <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[var(--cv-text)] font-mono tabular-nums">
            {item.value}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-muted)] tabular-nums">{item.sub}</p>
        </div>
      ))}
    </div>
  );
};
