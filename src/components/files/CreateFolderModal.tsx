import React, { useEffect, useState } from 'react';
import type { ProviderId } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface CreateFolderModalProps {
  open: boolean;
  defaultProvider: ProviderId;
  onClose: () => void;
  onCreate: (name: string, provider: ProviderId) => void;
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  open,
  defaultProvider,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [provider, setProvider] = useState<ProviderId>(defaultProvider);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setProvider(defaultProvider);
      setError('');
    }
  }, [open, defaultProvider]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a folder name.');
      return;
    }
    if (/[\\/:*?"<>|]/.test(trimmed)) {
      setError('Folder names cannot contain \\ / : * ? " < > |');
      return;
    }
    onCreate(trimmed, provider);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New folder"
      description="Create a folder in the current demo directory."
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Create folder (demo)
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="folder-name" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
            Folder name
          </label>
          <input
            id="folder-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Client Deliverables"
            className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-sm text-[var(--cv-text)]"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="folder-provider" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
            Cloud provider
          </label>
          <select
            id="folder-provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value as ProviderId)}
            className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-sm text-[var(--cv-text)] cursor-pointer"
          >
            <option value="google_drive">Google Drive (G:)</option>
            <option value="onedrive">Microsoft OneDrive (H:)</option>
            <option value="dropbox">Dropbox (Z:)</option>
          </select>
        </div>
      </form>
    </Modal>
  );
};
