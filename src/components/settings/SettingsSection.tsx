import React from 'react';

interface SettingsSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  children,
}) => (
  <section className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 lg:gap-8 py-6 border-b border-[var(--cv-border)] last:border-b-0">
    <div>
      <h2 className="text-sm font-semibold text-[var(--cv-text)]">{title}</h2>
      <p className="mt-1 text-xs text-[var(--cv-text-muted)] leading-relaxed">{description}</p>
    </div>
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] divide-y divide-[var(--cv-border)]">
      {children}
    </div>
  </section>
);
