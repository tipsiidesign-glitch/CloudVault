import React from 'react';
import type { ActivityEvent } from '../../types';
import { formatTimeAgo, getProviderLabel } from '../../utils/formatters';

interface ActivityFeedProps {
  events: ActivityEvent[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ events }) => {
  return (
    <div className="rounded-lg border border-[var(--cv-border)] bg-[var(--cv-surface)] flex flex-col">
      <div className="px-4 py-3 border-b border-[var(--cv-border)]">
        <h3 className="text-sm font-semibold text-[var(--cv-text)]">Recent activity</h3>
        <p className="text-xs text-[var(--cv-text-muted)]">Latest workspace events in this session</p>
      </div>
      <div className="divide-y divide-[var(--cv-border)]">
        {events.slice(0, 6).map((evt) => (
          <div key={evt.id} className="px-4 py-2.5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-[var(--cv-text)]">{evt.title}</p>
              <p className="text-xs text-[var(--cv-text-muted)] mt-0.5 leading-relaxed">
                {evt.detail}
                {evt.provider ? ` · ${getProviderLabel(evt.provider)}` : ''}
              </p>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[var(--cv-text-muted)] whitespace-nowrap shrink-0 mt-0.5">
              {formatTimeAgo(evt.timestamp)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
