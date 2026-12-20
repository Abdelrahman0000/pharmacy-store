import type { ReactNode } from 'react';

type EmptyStateProps = {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: ReactNode;
  compact?: boolean;
};

export function EmptyState({ eyebrow, title, body, action, compact }: EmptyStateProps) {
  return (
    <div className={`empty-state${compact ? ' empty-state--compact' : ''}`}>
      {eyebrow ? <p className="eyebrow eyebrow--plain">{eyebrow}</p> : null}
      <h3>{title}</h3>
      {body ? <p className="muted">{body}</p> : null}
      {action ? <div className="empty-state__action">{action}</div> : null}
    </div>
  );
}
