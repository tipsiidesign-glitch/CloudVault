import React, { useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  ArrowUpDown,
  FolderPlus,
  LayoutGrid,
  List,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CloudFileItem, ProviderId } from '../types';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FileBreadcrumbs } from '../components/files/FileBreadcrumbs';
import { FileListView } from '../components/files/FileListView';
import { FileGridView } from '../components/files/FileGridView';
import { CreateFolderModal } from '../components/files/CreateFolderModal';
import { RenameModal } from '../components/files/RenameModal';
import { FileInspectorModal } from '../components/files/FileInspectorModal';

type SortField = 'name' | 'size' | 'modified';

export const FileManager: React.FC = () => {
  const {
    files,
    selectedFileProviderFilter,
    setSelectedFileProviderFilter,
    createFolder,
    renameFileItem,
    deleteFileItems,
  } = useApp();

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [renamingItem, setRenamingItem] = useState<CloudFileItem | null>(null);
  const [inspectingItem, setInspectingItem] = useState<CloudFileItem | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);

  // Build breadcrumb trail
  const breadcrumbTrail = useMemo(() => {
    const trail: CloudFileItem[] = [];
    let cursor = currentFolderId;
    const byId = new Map(files.map((f) => [f.id, f]));
    while (cursor) {
      const folder = byId.get(cursor);
      if (!folder) break;
      trail.unshift(folder);
      cursor = folder.parentId;
    }
    return trail;
  }, [currentFolderId, files]);

  // Dynamic folder counts for accuracy after CRUD
  const enrichedFiles = useMemo(() => {
    const counts = new Map<string, number>();
    for (const f of files) {
      if (f.parentId) {
        counts.set(f.parentId, (counts.get(f.parentId) ?? 0) + 1);
      }
    }
    return files.map((f) => (f.isFolder ? { ...f, itemCount: counts.get(f.id) ?? 0 } : f));
  }, [files]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = enrichedFiles.filter((item) => {
      if (selectedFileProviderFilter !== 'all' && item.provider !== selectedFileProviderFilter) {
        return false;
      }
      if (q) {
        return item.name.toLowerCase().includes(q) || item.path.toLowerCase().includes(q);
      }
      return item.parentId === currentFolderId;
    });

    return filtered.sort((a, b) => {
      // Keep folders first
      if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1;
      let cmp = 0;
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortField === 'size') {
        cmp = a.sizeBytes - b.sizeBytes;
      } else {
        cmp = new Date(a.modifiedAt).getTime() - new Date(b.modifiedAt).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [enrichedFiles, searchQuery, selectedFileProviderFilter, currentFolderId, sortField, sortAsc]);

  const allSelected =
    visibleItems.length > 0 && visibleItems.every((item) => selectedIds.has(item.id));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleItems.map((i) => i.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const navigateFolder = (folderId: string | null) => {
    setCurrentFolderId(folderId);
    setSearchQuery('');
    setSelectedIds(new Set());
  };

  const handleOpenItem = (item: CloudFileItem) => {
    if (item.isFolder) {
      navigateFolder(item.id);
    } else {
      setInspectingItem(item);
    }
  };

  const selectedList = visibleItems.filter((item) => selectedIds.has(item.id));
  const defaultProvider: ProviderId =
    selectedFileProviderFilter === 'all' ? 'google_drive' : selectedFileProviderFilter;

  const providerTabs: Array<{ id: ProviderId | 'all'; label: string }> = [
    { id: 'all', label: 'All providers' },
    { id: 'google_drive', label: 'Google Drive' },
    { id: 'onedrive', label: 'OneDrive' },
    { id: 'dropbox', label: 'Dropbox' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--cv-text)]">
            File Manager
          </h1>
          <p className="mt-1 text-sm text-[var(--cv-text-muted)]">
            Unified cloud file browser · Demo-only operations (no real files modified)
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<FolderPlus className="w-3.5 h-3.5" />}
          onClick={() => setNewFolderOpen(true)}
        >
          New folder (demo)
        </Button>
      </div>

      {/* Filter tabs + Breadcrumbs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FileBreadcrumbs trail={breadcrumbTrail} onNavigate={navigateFolder} />

        <div className="flex items-center gap-1 p-1 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] overflow-x-auto">
          {providerTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedFileProviderFilter(tab.id);
                setSelectedIds(new Set());
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFileProviderFilter === tab.id
                  ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-sm'
                  : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar: Search, Sort, View switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--cv-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files and folders..."
            aria-label="Search files and folders"
            className="w-full h-9 pl-9 pr-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface)] text-sm text-[var(--cv-text)] placeholder:text-[var(--cv-text-muted)]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface)] overflow-hidden">
            <ArrowDownAZ className="w-3.5 h-3.5 text-[var(--cv-text-muted)] ml-2.5 shrink-0" />
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              aria-label="Sort files by"
              className="h-9 px-2 bg-transparent text-xs font-medium text-[var(--cv-text)] cursor-pointer focus:outline-none"
            >
              <option value="name">Sort: Name</option>
              <option value="size">Sort: Size</option>
              <option value="modified">Sort: Modified</option>
            </select>
            <button
              type="button"
              onClick={() => setSortAsc((prev) => !prev)}
              title={sortAsc ? 'Ascending order' : 'Descending order'}
              aria-label="Toggle sort direction"
              className="h-9 px-2.5 border-l border-[var(--cv-border)] text-[var(--cv-text-secondary)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="inline-flex items-center p-0.5 rounded-md border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-sm'
                  : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] shadow-sm'
                  : 'text-[var(--cv-text-muted)] hover:text-[var(--cv-text)]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Multi-select action bar */}
      {selectedList.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-md border border-[var(--cv-accent)]/40 bg-[var(--cv-accent-soft)]">
          <span className="text-xs font-medium text-[var(--cv-text)] tabular-nums">
            {selectedList.length} {selectedList.length === 1 ? 'item' : 'items'} selected
          </span>
          <div className="flex items-center gap-2">
            {selectedList.length === 1 && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Pencil className="w-3.5 h-3.5" />}
                onClick={() => setRenamingItem(selectedList[0])}
              >
                Rename
              </Button>
            )}
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => setPendingDeleteIds(selectedList.map((i) => i.id))}
            >
              Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Results */}
      {visibleItems.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title={searchQuery ? 'No matching files found' : 'This folder is empty'}
          description={
            searchQuery
              ? `No demo files or folders matched "${searchQuery}". Try another keyword or switch provider filter.`
              : 'Create a folder to test CloudVault mock file operations.'
          }
          action={
            searchQuery ? (
              <Button variant="secondary" size="sm" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={<FolderPlus className="w-3.5 h-3.5" />}
                onClick={() => setNewFolderOpen(true)}
              >
                Create folder
              </Button>
            )
          }
        />
      ) : viewMode === 'list' ? (
        <FileListView
          items={visibleItems}
          selectedIds={selectedIds}
          allSelected={allSelected}
          onToggleAll={toggleAll}
          onToggleOne={toggleOne}
          onOpenItem={handleOpenItem}
          onRenameItem={(item) => setRenamingItem(item)}
          onDeleteItem={(item) => setPendingDeleteIds([item.id])}
        />
      ) : (
        <FileGridView
          items={visibleItems}
          selectedIds={selectedIds}
          onToggleOne={toggleOne}
          onOpenItem={handleOpenItem}
          onRenameItem={(item) => setRenamingItem(item)}
          onDeleteItem={(item) => setPendingDeleteIds([item.id])}
        />
      )}

      {/* Modals */}
      <CreateFolderModal
        open={newFolderOpen}
        defaultProvider={defaultProvider}
        onClose={() => setNewFolderOpen(false)}
        onCreate={(name, provider) => createFolder(currentFolderId, name, provider)}
      />

      <RenameModal
        item={renamingItem}
        onClose={() => setRenamingItem(null)}
        onRename={renameFileItem}
      />

      <FileInspectorModal
        item={inspectingItem}
        onClose={() => setInspectingItem(null)}
        onRename={(item) => setRenamingItem(item)}
        onDelete={(item) => setPendingDeleteIds([item.id])}
      />

      <ConfirmDialog
        open={pendingDeleteIds.length > 0}
        onClose={() => setPendingDeleteIds([])}
        onConfirm={async () => {
          await deleteFileItems(pendingDeleteIds);
          setSelectedIds(new Set());
        }}
        title={
          pendingDeleteIds.length === 1
            ? 'Delete demo item?'
            : `Delete ${pendingDeleteIds.length} demo items?`
        }
        description="Selected items (and any nested files inside deleted folders) will be removed from the local Phase 1 demo state. No real cloud files are affected."
        confirmLabel="Delete (demo)"
        destructive
      />
    </div>
  );
};
