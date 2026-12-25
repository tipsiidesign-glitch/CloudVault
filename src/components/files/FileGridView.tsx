import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { CloudFileItem } from '../../types';
import { formatBytes, formatRelativeDate, getProviderLabel } from '../../utils/formatters';
import { FileIcon } from './FileIcon';
import { ProviderLogo } from '../ui/ProviderLogo';

interface FileGridViewProps {
  items: CloudFileItem[];
  selectedIds: Set<string>;
  onToggleOne: (id: string) => void;
  onOpenItem: (item: CloudFileItem) => void;
  onRenameItem: (item: CloudFileItem) => void;
  onDeleteItem: (item: CloudFileItem) => void;
}

export const FileGridView: React.FC<FileGridViewProps> = ({
  items,
  selectedIds,
  onToggleOne,
  onOpenItem,
  onRenameItem,
  onDeleteItem,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
      {items.map((item) => {
        const isSelected = selectedIds.has(item.id);
        return (
          <div
            key={item.id}
            className={`group rounded-lg border p-3.5 transition-colors flex flex-col gap-3 ${
              isSelected
                ? 'border-[var(--cv-accent)] bg-[var(--cv-accent-soft)]'
                : 'border-[var(--cv-border)] bg-[var(--cv-surface)] hover:border-[var(--cv-border-strong)] hover:bg-[var(--cv-surface-hover)]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenItem(item)}
                className="w-10 h-10 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center cursor-pointer"
                aria-label={`Open ${item.name}`}
              >
                <FileIcon category={item.category} className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onRenameItem(item)}
                  aria-label={`Rename ${item.name}`}
                  className="p-1 rounded text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] opacity-75 group-hover:opacity-100 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item)}
                  aria-label={`Delete ${item.name}`}
                  className="p-1 rounded text-[var(--cv-text-muted)] hover:text-red-500 opacity-75 group-hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggleOne(item.id)}
                  aria-label={`Select ${item.name}`}
                  className="ml-1 rounded border-[var(--cv-border-strong)] accent-[var(--cv-accent)] cursor-pointer"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenItem(item)}
              className="text-left min-w-0 cursor-pointer"
            >
              <p className="text-[13px] font-medium text-[var(--cv-text)] truncate">{item.name}</p>
              <p className="mt-0.5 text-xs font-mono tabular-nums text-[var(--cv-text-muted)]">
                {item.isFolder ? `${item.itemCount ?? 0} items` : formatBytes(item.sizeBytes)} ·{' '}
                {formatRelativeDate(item.modifiedAt)}
              </p>
            </button>

            <div className="flex items-center justify-between pt-2.5 border-t border-[var(--cv-border)] text-[11px] text-[var(--cv-text-muted)]">
              <span className="flex items-center gap-1.5 truncate">
                <ProviderLogo provider={item.provider} size={13} />
                {getProviderLabel(item.provider)}
              </span>
              {!item.isFolder && item.cachedLocally && <span>Cached</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
};
