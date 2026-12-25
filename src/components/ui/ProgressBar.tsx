import React from 'react';
import { cn } from '../../utils/formatters';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: string;
  heightClass?: string;
  className?: string;
  ariaLabel?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'var(--cv-accent)',
  heightClass = 'h-1.5',
  className,
  ariaLabel,
}) => {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={cn('w-full overflow-hidden rounded-full bg-[var(--cv-border)]', heightClass, className)}
    >
      <div
        className="h-full rounded-full transition-transform duration-200 origin-left"
        style={{
          width: '100%',
          transform: `scaleX(${clamped / 100})`,
          backgroundColor: color,
        }}
      />
    </div>
  );
};
