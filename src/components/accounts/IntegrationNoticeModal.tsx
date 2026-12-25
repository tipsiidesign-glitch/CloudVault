import React from 'react';
import { getProviderLabel } from '../../utils/formatters';
import type { ProviderId } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ProviderLogo } from '../ui/ProviderLogo';

interface IntegrationNoticeModalProps {
  provider: ProviderId | null;
  onClose: () => void;
}

export const IntegrationNoticeModal: React.FC<IntegrationNoticeModalProps> = ({
  provider,
  onClose,
}) => {
  if (!provider) return null;
  const label = getProviderLabel(provider);

  return (
    <Modal
      open={Boolean(provider)}
      onClose={onClose}
      title={`${label} integration pending`}
      description="Phase 1 frontend prototype — no real OAuth request was performed."
      maxWidthClass="max-w-md"
      footer={
        <Button variant="primary" size="sm" onClick={onClose}>
          Understood
        </Button>
      }
    >
      <div className="space-y-3 text-sm text-[var(--cv-text-secondary)] leading-relaxed">
        <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--cv-border)]">
          <ProviderLogo provider={provider} size={20} />
          <span className="font-medium text-[var(--cv-text)]">{label} OAuth 2.0 (Phase 2)</span>
        </div>
        <p>
          CloudVault does not simulate fake sign-in or store real cloud credentials in this frontend prototype.
        </p>
        <p className="text-xs text-[var(--cv-text-muted)]">
          In Phase 2, connecting an account will invoke <span className="font-mono text-[var(--cv-text-secondary)]">AuthenticationService.beginOAuthFlow()</span> via the native Tauri + Rust backend and Windows system browser using PKCE.
        </p>
      </div>
    </Modal>
  );
};
