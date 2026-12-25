import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { CloudFileItem } from '../../types';
import { formatBytes, formatRelativeDate, getProviderLabel } from '../../utils/formatters';
import { FileIcon } from './FileIcon';
import { ProviderLogo } from '../ui/ProviderLogo';

interface FileListViewProps {
  items: CloudFileItem[];
  selectedIds: Set<string>;
  allSelected: boolean;
  onToggleAll: () => void;
  onToggleOne: (id: string) => void;
  onOpenItem: (item: CloudFileItem) => void;
  onRenameItem: (item: CloudFileItem) => void;
  onDeleteItem: (item: CloudFileItem) => void;
}

export const FileListView: React.FC<FileListViewProps> = ({
  items,
  selectedIds,
  allSelected,
  onToggleAll,
  onToggleOne,
  onOpenItem,
  onRenameItem,
  onDeleteItem,
}) => {
  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[680px]">
        <thead>
          <tr className="border-b border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] text-[11px] font-medium text-[var(--cv-text-muted)]">
            <th className="w-10 px-3 py-2.5">
              <input
                type="checkbox"
                checked={allSelected && items.length > 0}
                onChange={onToggleAll}
                aria-label="Select all items"
                className="rounded border-[var(--cv-border-strong)] accent-[var(--cv-accent)] cursor-pointer"
              />
            </th>
            <th className="px-3 py-2.5">Name</th>
            <th className="px-3 py-2.5 w-36">Provider</th>
            <th className="px-3 py-2.5 w-28 text-right">Size</th>
            <th className="px-3 py-2.5 w-36 text-right">Modified</th>
            <th className="px-3 py-2.5 w-20 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--cv-border)] text-[13px]">
          {items.map((item) => {
            const isSelected = selectedIds.has(item.id);
            return (
              <tr
                key={item.id}
                className={`h-11 transition-colors ${
                  isSelected
                    ? 'bg-[var(--cv-accent-soft)]'
                    : 'hover:bg-[var(--cv-surface-hover)]'
                }`}
              >
                <td className="px-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleOne(item.id)}
                    aria-label={`Select ${item.name}`}
                    className="rounded border-[var(--cv-border-strong)] accent-[var(--cv-accent)] cursor-pointer"
                  />
                </td>
                <td className="px-3">
                  <button
                    type="button"
                    onClick={() => onOpenItem(item)}
                    className="flex items-center gap-2.5 min-w-0 max-w-full text-left cursor-pointer group"
                  >
                    <FileIcon category={item.category} />
                    <span className="font-medium text-[var(--cv-text)] group-hover:text-[var(--cv-accent)] transition-colors truncate">
                      {item.name}
                    </span>
                    {!item.isFolder && item.cachedLocally && (
                      <span className="text-[11px] text-[var(--cv-text-muted)] shrink-0 hidden sm:inline">
                        · Cached
                      </span>
                    )}
                  </button>
                </td>
                <td className="px-3">
                  <div className="flex items-center gap-2 text-xs text-[var(--cv-text-secondary)] whitespace-nowrap">
                    <ProviderLogo provider={item.provider} size={14} />
                    <span>{getProviderLabel(item.provider)}</span>
                  </div>
                </td>
                <td className="px-3 text-right font-mono text-xs tabular-nums text-[var(--cv-text-secondary)] whitespace-nowrap">
                  {item.isFolder ? `${item.itemCount ?? 0} items` : formatBytes(item.sizeBytes)}
                </td>
                <td className="px-3 text-right font-mono text-xs tabular-nums text-[var(--cv-text-muted)] whitespace-nowrap">
                  {formatRelativeDate(item.modifiedAt)}
                </td>
                <td className="px-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onRenameItem(item)}
                      title="Rename"
                      aria-label={`Rename ${item.name}`}
                      className="p-1.5 rounded text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-subtle)] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item)}
                      title="Delete"
                      aria-label={`Delete ${item.name}`}
                      className="p-1.5 rounded text-[var(--cv-text-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
