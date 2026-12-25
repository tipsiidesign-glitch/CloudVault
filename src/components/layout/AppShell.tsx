import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sidebar } from '../sidebar/Sidebar';
import { TopBar } from './TopBar';
import { ToastContainer } from '../ui/ToastContainer';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[var(--cv-canvas)] text-[var(--cv-text)]">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1320px] mx-auto w-full">{children}</div>
        </main>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
