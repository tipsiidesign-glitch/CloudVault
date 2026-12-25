import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import type { CloudFileItem } from '../../types';

interface FileBreadcrumbsProps {
  trail: CloudFileItem[];
  onNavigate: (folderId: string | null) => void;
}

export const FileBreadcrumbs: React.FC<FileBreadcrumbsProps> = ({ trail, onNavigate }) => {
  return (
    <nav aria-label="Folder path" className="flex items-center gap-1 text-sm overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => onNavigate(null)}
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          trail.length === 0
            ? 'text-[var(--cv-text)] font-medium bg-[var(--cv-surface)] border border-[var(--cv-border)]'
            : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)]'
        }`}
      >
        <Home className="w-3.5 h-3.5" />
        <span>All files</span>
      </button>

      {trail.map((folder, index) => {
        const isLast = index === trail.length - 1;
        return (
          <React.Fragment key={folder.id}>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--cv-text-muted)] shrink-0" />
            <button
              type="button"
              onClick={() => onNavigate(folder.id)}
              className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isLast
                  ? 'text-[var(--cv-text)] font-medium bg-[var(--cv-surface)] border border-[var(--cv-border)]'
                  : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)]'
              }`}
            >
              {folder.name}
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
