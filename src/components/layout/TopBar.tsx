import React from 'react';
import { Menu, Moon, RefreshCw, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PageId } from '../../types';
import { Button } from '../ui/Button';

const PAGE_LABELS: Record<PageId, string> = {
  overview: 'Overview',
  drives: 'My Cloud Drives',
  files: 'File Manager',
  transfers: 'Transfers',
  analytics: 'Storage Analytics',
  cache: 'Cache Manager',
  accounts: 'Connected Accounts',
  settings: 'Settings',
};

export const TopBar: React.FC = () => {
  const {
    activePage,
    setMobileMenuOpen,
    settings,
    updateSettings,
    refreshDemoSync,
    setActivePage,
  } = useApp();

  const toggleTheme = () => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  };

  return (
    <header className="h-14 shrink-0 border-b border-[var(--cv-border)] bg-[var(--cv-canvas)] px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-md text-[var(--cv-text-secondary)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <button
            type="button"
            onClick={() => setActivePage('overview')}
            className="text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            CloudVault
          </button>
          <span className="text-[var(--cv-text-muted)]" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-[var(--cv-text)] truncate">
            {PAGE_LABELS[activePage]}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {activePage !== 'drives' && (
          <span className="hidden md:inline text-xs text-amber-600 dark:text-amber-400 mr-2 whitespace-nowrap shrink-0">
            Demo data · Phase 1 preview
          </span>
        )}
        <button
          type="button"
          onClick={toggleTheme}
          title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
          className="p-2 rounded-md text-[var(--cv-text-secondary)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] transition-colors cursor-pointer"
        >
          {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        {activePage !== 'drives' && (
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => refreshDemoSync()}
          >
            Refresh (demo)
          </Button>
        )}
      </div>
    </header>
  );
};
