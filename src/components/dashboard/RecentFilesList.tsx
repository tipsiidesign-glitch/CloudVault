import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { CloudFileItem } from '../../types';
import { formatBytes, formatRelativeDate, getProviderLabel } from '../../utils/formatters';
import { FileIcon } from '../files/FileIcon';
import { Button } from '../ui/Button';

interface RecentFilesListProps {
  files: CloudFileItem[];
  onViewAll: () => void;
}

export const RecentFilesList: React.FC<RecentFilesListProps> = ({ files, onViewAll }) => {
  const recent = [...files]
    .filter((f) => !f.isFolder)
    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())
    .slice(0, 6);

  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--cv-border)]">
        <div>
          <h3 className="text-sm font-semibold text-[var(--cv-text)]">Recent files</h3>
          <p className="text-xs text-[var(--cv-text-muted)]">Latest modified items across demo vaults</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowRight className="w-3.5 h-3.5" />}
          onClick={onViewAll}
        >
          Open files
        </Button>
      </div>

      <div className="divide-y divide-[var(--cv-border)]">
        {recent.map((file) => (
          <button
            key={file.id}
            type="button"
            onClick={onViewAll}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--cv-surface-hover)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileIcon category={file.category} />
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[var(--cv-text)] truncate">{file.name}</p>
                <p className="text-[11px] text-[var(--cv-text-muted)] truncate">
                  {getProviderLabel(file.provider)} · {formatRelativeDate(file.modifiedAt)}
                </p>
              </div>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--cv-text-secondary)] shrink-0">
              {formatBytes(file.sizeBytes)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
