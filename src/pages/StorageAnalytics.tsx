import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { GB, formatBytes, formatRelativeDate, getProviderLabel } from '../utils/formatters';
import { FileIcon } from '../components/files/FileIcon';
import { ProgressBar } from '../components/ui/ProgressBar';

export const StorageAnalytics: React.FC = () => {
  const { accounts, files, transfers, storageHistory, fileTypeDistribution } = useApp();

  const providerBarData = useMemo(() => {
    const connected = accounts.filter((a) => a.status === 'connected');
    return connected.map((acc) => ({
      name: acc.providerName.replace('Microsoft ', ''),
      used: Number((acc.usedBytes / GB).toFixed(1)),
      available: Number(Math.max(0, (acc.totalBytes - acc.usedBytes) / GB).toFixed(1)),
    }));
  }, [accounts]);

  const largestFiles = useMemo(
    () =>
      [...files]
        .filter((f) => !f.isFolder)
        .sort((a, b) => b.sizeBytes - a.sizeBytes)
        .slice(0, 6),
    [files]
  );

  const recentUploads = useMemo(
    () =>
      transfers
        .filter((t) => t.direction === 'upload')
        .slice(0, 5),
    [transfers]
  );

  const maxTypeGb = Math.max(...fileTypeDistribution.map((f) => f.sizeGb), 1);

  const tooltipStyle = {
    backgroundColor: 'var(--cv-surface)',
    borderColor: 'var(--cv-border)',
    borderRadius: '6px',
    fontSize: '12px',
    color: 'var(--cv-text)',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
          Storage Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--cv-text-muted)]">
          Illustrative demo metrics across connected cloud providers · Demo data
        </p>
      </div>

      {/* Primary charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">
              Used vs available space by provider
            </h2>
            <p className="text-xs text-[var(--cv-text-muted)]">Capacity in GB (illustrative)</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerBarData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cv-border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--cv-text-muted)', fontSize: 12 }}
                  axisLine={{ stroke: 'var(--cv-border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="G"
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(val: unknown) => `${String(val)} GB`} />
                <Bar dataKey="used" name="Used" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} />
                <Bar dataKey="available" name="Available" stackId="a" fill="var(--cv-border-strong)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">
              Storage usage trend (6 months)
            </h2>
            <p className="text-xs text-[var(--cv-text-muted)]">Combined quota utilization in GB (demo)</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={storageHistory} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="cvTotalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--cv-border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--cv-text-muted)', fontSize: 12 }}
                  axisLine={{ stroke: 'var(--cv-border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--cv-text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="G"
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(val: unknown) => `${String(val)} GB`} />
                <Area
                  type="monotone"
                  dataKey="googleDriveGb"
                  name="Google Drive"
                  stroke="#34A853"
                  fill="none"
                  strokeWidth={1.75}
                />
                <Area
                  type="monotone"
                  dataKey="oneDriveGb"
                  name="OneDrive"
                  stroke="#0078D4"
                  fill="none"
                  strokeWidth={1.75}
                />
                <Area
                  type="monotone"
                  dataKey="totalGb"
                  name="Total used"
                  stroke="#3B82F6"
                  fill="url(#cvTotalGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* File type distribution + Recent uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] p-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">File type distribution</h2>
            <p className="text-xs text-[var(--cv-text-muted)]">Estimated breakdown across 180 GB demo usage</p>
          </div>

          <div className="space-y-3">
            {fileTypeDistribution.map((entry) => (
              <div key={entry.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--cv-text)]">{entry.category}</span>
                  <span className="font-mono tabular-nums text-[var(--cv-text-secondary)]">
                    {entry.sizeGb} GB · {entry.fileCount.toLocaleString()} files
                  </span>
                </div>
                <ProgressBar
                  value={(entry.sizeGb / maxTypeGb) * 100}
                  color={entry.color}
                  heightClass="h-1.5"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--cv-border)]">
            <h2 className="text-sm font-semibold text-[var(--cv-text)]">Recent uploads</h2>
            <p className="text-xs text-[var(--cv-text-muted)]">Latest upload entries from the demo queue</p>
          </div>
          <div className="divide-y divide-[var(--cv-border)]">
            {recentUploads.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[var(--cv-text)] truncate">
                    {item.fileName}
                  </p>
                  <p className="text-xs text-[var(--cv-text-muted)] truncate">
                    {getProviderLabel(item.provider)} · {formatRelativeDate(item.startedAt)} · {item.status}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[var(--cv-text-secondary)] shrink-0">
                  {formatBytes(item.fileSizeBytes)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Largest files table */}
      <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] overflow-x-auto">
        <div className="px-4 py-3 border-b border-[var(--cv-border)]">
          <h2 className="text-sm font-semibold text-[var(--cv-text)]">Largest files</h2>
          <p className="text-xs text-[var(--cv-text-muted)]">Top storage consumers in demo folders</p>
        </div>
        <table className="w-full text-left border-collapse min-w-[560px]">
          <thead>
            <tr className="border-b border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] text-[11px] font-medium text-[var(--cv-text-muted)]">
              <th className="px-4 py-2.5">File</th>
              <th className="px-4 py-2.5">Provider</th>
              <th className="px-4 py-2.5">Path</th>
              <th className="px-4 py-2.5 text-right">Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--cv-border)] text-[13px]">
            {largestFiles.map((file) => (
              <tr key={file.id} className="h-11 hover:bg-[var(--cv-surface-hover)] transition-colors">
                <td className="px-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileIcon category={file.category} />
                    <span className="font-medium text-[var(--cv-text)] truncate">{file.name}</span>
                  </div>
                </td>
                <td className="px-4 text-xs text-[var(--cv-text-secondary)] whitespace-nowrap">
                  {getProviderLabel(file.provider)}
                </td>
                <td className="px-4 text-xs font-mono text-[var(--cv-text-muted)] truncate max-w-xs">
                  {file.path}
                </td>
                <td className="px-4 text-right font-mono text-xs tabular-nums text-[var(--cv-text)] whitespace-nowrap">
                  {formatBytes(file.sizeBytes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
