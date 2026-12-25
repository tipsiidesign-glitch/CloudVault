import React from 'react';
import { cn } from '../../utils/formatters';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...props
}) => {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--cv-accent)] text-white hover:bg-[var(--cv-accent-hover)] border border-transparent',
    secondary:
      'bg-[var(--cv-surface)] text-[var(--cv-text)] border border-[var(--cv-border)] hover:border-[var(--cv-border-strong)] hover:bg-[var(--cv-surface-hover)]',
    ghost:
      'bg-transparent text-[var(--cv-text-secondary)] border border-transparent hover:text-[var(--cv-text)] hover:bg-[var(--cv-surface-hover)]',
    danger:
      'bg-red-600/12 text-red-600 dark:text-red-400 border border-red-500/25 hover:bg-red-600/20',
  };

  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-md',
    md: 'px-4 py-2 text-sm gap-2 rounded-md',
  };

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      {children}
    </button>
  );
};
