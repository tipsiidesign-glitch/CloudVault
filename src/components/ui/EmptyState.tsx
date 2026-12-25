import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[var(--cv-border)] rounded-lg bg-[var(--cv-surface)]">
    <div className="w-10 h-10 rounded-md bg-[var(--cv-surface-subtle)] border border-[var(--cv-border)] flex items-center justify-center text-[var(--cv-text-muted)] mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-semibold text-[var(--cv-text)]">{title}</h3>
    <p className="mt-1 text-xs text-[var(--cv-text-muted)] max-w-sm leading-relaxed">
      {description}
    </p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
