/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { Overview } from './pages/Overview';
import { MyCloudDrives } from './pages/MyCloudDrives';
import { FileManager } from './pages/FileManager';
import { Transfers } from './pages/Transfers';
import { StorageAnalytics } from './pages/StorageAnalytics';
import { CacheManager } from './pages/CacheManager';
import { ConnectedAccounts } from './pages/ConnectedAccounts';
import { Settings } from './pages/Settings';

const CloudVaultRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'overview':
      return <Overview />;
    case 'drives':
      return <MyCloudDrives />;
    case 'files':
      return <FileManager />;
    case 'transfers':
      return <Transfers />;
    case 'analytics':
      return <StorageAnalytics />;
    case 'cache':
      return <CacheManager />;
    case 'accounts':
      return <ConnectedAccounts />;
    case 'settings':
      return <Settings />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <CloudVaultRouter />
      </AppShell>
    </AppProvider>
  );
}
