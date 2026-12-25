import React from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Database,
  FolderOpen,
  HardDrive,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { APP_VERSION } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import type { PageId } from '../../types';
import { cn } from '../../utils/formatters';
import { CloudVaultLogo } from '../ui/ProviderLogo';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'drives', label: 'My Cloud Drives', icon: HardDrive },
  { id: 'files', label: 'File Manager', icon: FolderOpen },
  { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
];

const SYSTEM_NAV: NavItem[] = [
  { id: 'analytics', label: 'Storage Analytics', icon: BarChart3 },
  { id: 'cache', label: 'Cache Manager', icon: Database },
  { id: 'accounts', label: 'Connected Accounts', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    transfers,
    drives,
  } = useApp();

  const activeTransferCount = transfers.filter((t) => t.status === 'active').length;
  const mountedDriveCount = drives.filter((d) => d.mountStatus === 'mounted').length;

  const handleSelect = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const renderNavGroup = (items: NavItem[], title?: string) => (
    <div className="space-y-0.5">
      {title && !sidebarCollapsed && (
        <div className="px-2.5 pb-1.5 pt-3 text-[11px] font-medium text-[var(--cv-text-muted)]">
          {title}
        </div>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelect(item.id)}
            title={sidebarCollapsed ? item.label : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap',
              sidebarCollapsed ? 'justify-center px-0' : '',
              isActive
                ? 'bg-[var(--cv-surface)] text-[var(--cv-text)] border border-[var(--cv-border)]'
                : 'text-[var(--cv-text-secondary)] border border-transparent hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)]'
            )}
          >
            <Icon
              className={cn(
                'w-4 h-4 shrink-0',
                isActive ? 'text-[var(--cv-accent)]' : 'text-[var(--cv-text-muted)]'
              )}
            />
            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            {!sidebarCollapsed && item.id === 'transfers' && activeTransferCount > 0 && (
              <span className="ml-auto font-mono text-[11px] tabular-nums text-[var(--cv-text-muted)]">
                {activeTransferCount}
              </span>
            )}
            {!sidebarCollapsed && item.id === 'drives' && (
              <span className="ml-auto font-mono text-[11px] tabular-nums text-[var(--cv-text-muted)]">
                {mountedDriveCount}/{drives.length}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <aside
      className={cn(
        'flex flex-col h-full bg-[var(--cv-sidebar)] border-r border-[var(--cv-border)] transition-[width] duration-200 select-none shrink-0',
        sidebarCollapsed ? 'w-[68px]' : 'w-[244px]'
      )}
    >
      {/* Brand header */}
      <div
        className={cn(
          'flex items-center h-14 px-3.5 border-b border-[var(--cv-border)] shrink-0',
          sidebarCollapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <CloudVaultLogo size={24} />
          {!sidebarCollapsed && (
            <span className="font-display text-[15px] font-semibold tracking-tight text-[var(--cv-text)] whitespace-nowrap">
              CloudVault
            </span>
          )}
        </button>

        {/* Desktop collapse control */}
        {!sidebarCollapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-md text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}

        {/* Mobile close control */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2" aria-label="Main navigation">
        {renderNavGroup(PRIMARY_NAV)}
        <div className={cn('my-2 border-t border-[var(--cv-border)]', sidebarCollapsed ? 'mx-1' : 'mx-2')} />
        {renderNavGroup(SYSTEM_NAV, 'Workspace')}
      </nav>

      {/* Expand button when collapsed */}
      {sidebarCollapsed && (
        <div className="hidden lg:flex justify-center pb-2">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="p-2 rounded-md text-[var(--cv-text-muted)] hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)] transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Footer status & version */}
      <div
        className={cn(
          'border-t border-[var(--cv-border)] px-3.5 py-3 shrink-0',
          sidebarCollapsed && 'px-2 text-center'
        )}
      >
        {sidebarCollapsed ? (
          <div className="font-mono text-[10px] text-[var(--cv-text-muted)] tabular-nums" title={`Demo mode · v${APP_VERSION}`}>
            v0.1
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[var(--cv-text-secondary)] font-medium">Demo mode</span>
              <span className="text-[var(--cv-text-muted)]">Local state</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--cv-text-muted)] font-mono tabular-nums">
              <span>Phase 1 UI</span>
              <span>v{APP_VERSION}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop rail */}
      <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
