import React, { useEffect, useState } from 'react';
import type { VirtualDrive } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Toggle } from '../ui/Toggle';

interface DriveConfigModalProps {
  drive: VirtualDrive | null;
  availableLetters: string[];
  onClose: () => void;
  onSave: (
    driveId: string,
    patch: Partial<Pick<VirtualDrive, 'name' | 'letter' | 'autoMount' | 'readOnly' | 'cacheMode'>>
  ) => void;
}

export const DriveConfigModal: React.FC<DriveConfigModalProps> = ({
  drive,
  availableLetters,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [letter, setLetter] = useState('G:');
  const [autoMount, setAutoMount] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [cacheMode, setCacheMode] = useState<'full' | 'writes' | 'minimal'>('full');

  useEffect(() => {
    if (!drive) return;
    setName(drive.name);
    setLetter(drive.letter);
    setAutoMount(drive.autoMount);
    setReadOnly(drive.readOnly);
    setCacheMode(drive.cacheMode);
  }, [drive]);

  if (!drive) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(drive.id, {
      name: name.trim(),
      letter,
      autoMount,
      readOnly,
      cacheMode,
    });
    onClose();
  };

  return (
    <Modal
      open={Boolean(drive)}
      onClose={onClose}
      title={`Configure ${drive.name}`}
      description="Demo configuration only. Settings are mapped to the future WinFsp + rclone mount profile."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit}>
            Save changes
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="drive-name" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
            Drive label
          </label>
          <input
            id="drive-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-sm text-[var(--cv-text)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="drive-letter" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
              Windows drive letter
            </label>
            <select
              id="drive-letter"
              value={letter}
              onChange={(e) => setLetter(e.target.value)}
              className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] font-mono text-sm text-[var(--cv-text)] cursor-pointer"
            >
              {availableLetters.map((ltr) => (
                <option key={ltr} value={ltr}>
                  {ltr}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cache-mode" className="block text-xs font-medium text-[var(--cv-text-secondary)]">
              VFS cache mode
            </label>
            <select
              id="cache-mode"
              value={cacheMode}
              onChange={(e) => setCacheMode(e.target.value as 'full' | 'writes' | 'minimal')}
              className="w-full h-9 px-3 rounded-md border border-[var(--cv-border)] bg-[var(--cv-canvas)] text-sm text-[var(--cv-text)] cursor-pointer"
            >
              <option value="full">Full (read + write cache)</option>
              <option value="writes">Writes (buffer uploads)</option>
              <option value="minimal">Minimal (low disk usage)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 space-y-3 border-t border-[var(--cv-border)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--cv-text)]">Auto-mount on startup</p>
              <p className="text-xs text-[var(--cv-text-muted)]">Mount this virtual drive when CloudVault launches.</p>
            </div>
            <Toggle checked={autoMount} onChange={setAutoMount} ariaLabel="Auto-mount on startup" />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--cv-text)]">Read-only mode</p>
              <p className="text-xs text-[var(--cv-text-muted)]">Prevent local modifications from syncing back to the cloud.</p>
            </div>
            <Toggle checked={readOnly} onChange={setReadOnly} ariaLabel="Read-only mode" />
          </div>
        </div>
      </form>
    </Modal>
  );
};
