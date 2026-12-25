import React from 'react';
import { cn } from '../../utils/formatters';
import type { ProviderId } from '../../types';

interface LogoProps {
  className?: string;
  size?: number;
}

export const CloudVaultLogo: React.FC<LogoProps> = ({ className, size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0', className)}
    aria-hidden="true"
  >
    <rect width="28" height="28" rx="6" fill="var(--cv-accent)" />
    <path
      d="M8.5 17.5C6.84315 17.5 5.5 16.1569 5.5 14.5C5.5 13.0056 6.59283 11.7662 8.02358 11.5376C8.55405 9.26105 10.5944 7.5625 13.0312 7.5625C15.8648 7.5625 18.1619 9.85964 18.1619 12.6932C18.1619 12.7524 18.1609 12.8114 18.1589 12.8701C18.4317 12.7918 18.7201 12.75 19.0182 12.75C20.7376 12.75 22.1312 14.1436 22.1312 15.8625C22.1312 16.7681 21.7443 17.5835 21.1264 18.1526"
      stroke="white"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <rect x="10.2" y="15.2" width="7.6" height="5.3" rx="1.4" stroke="white" strokeWidth="1.75" />
    <path d="M12.3 15.2V13.8C12.3 12.8611 13.0611 12.1 14 12.1C14.9389 12.1 15.7 12.8611 15.7 13.8V15.2" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

export const ProviderLogo: React.FC<{ provider: ProviderId; size?: number; className?: string }> = ({
  provider,
  size = 20,
  className,
}) => {
  if (provider === 'google_drive') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={cn('shrink-0', className)}
        aria-hidden="true"
      >
        <path d="M8.5 3.5H15.5L21.5 14H14.5L8.5 3.5Z" fill="#FFC107" />
        <path d="M2.5 14L6 20H18L21.5 14H9.5L2.5 14Z" fill="#4285F4" />
        <path d="M8.5 3.5L2.5 14L6 20L12 9.5L8.5 3.5Z" fill="#0F9D58" />
      </svg>
    );
  }

  if (provider === 'onedrive') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={cn('shrink-0', className)}
        aria-hidden="true"
      >
        <path
          d="M15.2 18.5H6.8C4.4 18.5 2.5 16.6 2.5 14.3C2.5 12.2 4 10.5 6 10.2C6.8 7.5 9.2 5.5 12.2 5.5C15.1 5.5 17.5 7.4 18.3 10.1C20.1 10.5 21.5 12.2 21.5 14.2C21.5 16.6 19.6 18.5 17.2 18.5H15.2Z"
          fill="#0364B8"
        />
        <path
          d="M15.2 18.5H17.2C19.6 18.5 21.5 16.6 21.5 14.2C21.5 12.2 20.1 10.5 18.3 10.1L11.5 14.2L15.2 18.5Z"
          fill="#28A8EA"
        />
        <path
          d="M6.8 18.5H15.2L11.5 14.2L6 10.2C4 10.5 2.5 12.2 2.5 14.3C2.5 16.6 4.4 18.5 6.8 18.5Z"
          fill="#0078D4"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <path d="M7 4L2 7.2L7 10.4L12 7.2L7 4Z" fill="#2563EB" />
      <path d="M17 4L12 7.2L17 10.4L22 7.2L17 4Z" fill="#2563EB" />
      <path d="M2 13.6L7 16.8L12 13.6L7 10.4L2 13.6Z" fill="#3B82F6" />
      <path d="M17 10.4L12 13.6L17 16.8L22 13.6L17 10.4Z" fill="#3B82F6" />
      <path d="M12 14.8L7 18L12 21L17 18L12 14.8Z" fill="#1D4ED8" />
    </svg>
  );
};
