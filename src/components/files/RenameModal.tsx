import React, { useEffect, useState } from 'react';
import type { CloudFileItem } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface RenameModalProps {
  item: CloudFileItem | null;
  onClose: () => void;
  onRename: (itemId: string, newName: string) => void;
}

export const RenameModal: React.FC<RenameModalProps> = ({ item, onClose, onRename }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setError('');
    }
  }, [item]);

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Name cannot be empty.');
      return;
    }
    if (/[\\/:*?"<>|]/.test(trimmed)) {
      setError('Names cannot contain \\ / : * ? " < > |');
      return;
    }
    onRename(item.id, trimmed);
    onClose();
  };

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={item.isFolder ? 'Rename folder' : 'Rename file'}
      description="Updates local demo metadata only."
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Save name (demo)
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-1.5">
        <label htmlFor="rename-input" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
          New name
        </label>
        <input
          id="rename-input"
          type="text"
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-sm text-[var(--cv-text)]"
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
      </form>
    </Modal>
  );
};
