import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { CloudFileItem } from '../../types';
import { formatBytes, formatRelativeDate, getProviderLabel } from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FileIcon } from './FileIcon';
import { ProviderLogo } from '../ui/ProviderLogo';

interface FileInspectorModalProps {
  item: CloudFileItem | null;
  onClose: () => void;
  onRename: (item: CloudFileItem) => void;
  onDelete: (item: CloudFileItem) => void;
}

export const FileInspectorModal: React.FC<FileInspectorModalProps> = ({
  item,
  onClose,
  onRename,
  onDelete,
}) => {
  if (!item) return null;

  const rows = [
    { label: 'Provider', value: getProviderLabel(item.provider) },
    { label: 'Path', value: item.path, mono: true },
    { label: 'Size', value: item.isFolder ? '—' : formatBytes(item.sizeBytes), mono: true },
    { label: 'Modified', value: formatRelativeDate(item.modifiedAt), mono: true },
    { label: 'Type', value: item.mimeType ?? (item.extension ? item.extension.toUpperCase() : 'File'), mono: true },
    { label: 'Local cache', value: item.cachedLocally ? 'Cached in demo storage' : 'Cloud-only placeholder' },
  ];

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title="File details"
      description="Demo metadata preview — no file contents are downloaded in Phase 1."
      maxWidthClass="max-w-md"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => {
              onClose();
              onDelete(item);
            }}
          >
            Delete (demo)
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Pencil className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                onRename(item);
              }}
            >
              Rename
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-[var(--cv-border)]">
          <div className="w-10 h-10 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] flex items-center justify-center shrink-0">
            <FileIcon category={item.category} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--cv-text)] break-words">{item.name}</p>
            <div className="flex items-center gap-1.5 text-xs text-[var(--cv-text-muted)] mt-0.5">
              <ProviderLogo provider={item.provider} size={12} />
              <span>{getProviderLabel(item.provider)}</span>
            </div>
          </div>
        </div>

        <dl className="divide-y divide-[var(--cv-border)]">
          {rows.map((row) => (
            <div key={row.label} className="py-2 flex items-start justify-between gap-4 text-xs">
              <dt className="text-[var(--cv-text-muted)] shrink-0">{row.label}</dt>
              <dd
                className={`text-right text-[var(--cv-text)] break-all ${
                  row.mono ? 'font-mono tabular-nums' : ''
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  );
};
