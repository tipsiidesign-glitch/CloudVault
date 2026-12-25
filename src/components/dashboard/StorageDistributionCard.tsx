import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CloudAccount } from '../../types';
import { GB, formatGbExact, getProviderAccent } from '../../utils/formatters';

interface StorageDistributionCardProps {
  accounts: CloudAccount[];
}

export const StorageDistributionCard: React.FC<StorageDistributionCardProps> = ({ accounts }) => {
  const connected = accounts.filter((a) => a.status === 'connected');
  const chartData = connected.map((acc) => ({
    name: acc.providerName.replace('Microsoft ', ''),
    value: Number((acc.usedBytes / GB).toFixed(1)),
    totalGb: Number((acc.totalBytes / GB).toFixed(1)),
    color: getProviderAccent(acc.provider),
  }));

  const totalUsed = connected.reduce((sum, a) => sum + a.usedBytes, 0);

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-4 flex flex-col h-full">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Storage distribution</h3>
          <p className="text-xs text-[var(--cv-text-muted)]">Used space by cloud provider · Demo data</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--cv-text-secondary)]">
          {formatGbExact(totalUsed)}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] items-center gap-4 flex-1">
        <div className="h-[160px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={70}
                paddingAngle={2}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: unknown) => [`${String(value)} GB`, 'Used']}
                contentStyle={{
                  backgroundColor: 'var(--cv-surface)',
                  borderColor: 'var(--cv-border)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: 'var(--cv-text)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3 min-w-0">
          {chartData.map((item) => {
            const share = totalUsed > 0 ? Math.round(((item.value * GB) / totalUsed) * 100) : 0;
            return (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 text-[var(--cv-text)] font-medium truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.name}
                  </span>
                  <span className="font-mono tabular-nums text-[var(--cv-text-secondary)] shrink-0">
                    {item.value} GB · {share}%
                  </span>
                </div>
                <p className="text-[11px] text-[var(--cv-text-muted)] pl-4 font-mono tabular-nums">
                  of {item.totalGb} GB quota
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
