import type { ReactNode } from 'react';
import { Wordmark } from '../../components/Wordmark';

type AuthShellProps = {
  title: string;
  lead: string;
  asideTitle: string;
  asideBody: string;
  children: ReactNode;
};

export function AuthShell({ title, lead, asideTitle, asideBody, children }: AuthShellProps) {
  return (
    <div className="page">
      <div className="container">
        <div className="auth-shell">
          <div className="auth-shell__form">
            <p className="eyebrow eyebrow--plain">حساب Pharmora</p>
            <h1>{title}</h1>
            <p className="muted">{lead}</p>
            {children}
          </div>
          <aside className="auth-shell__aside">
            <Wordmark tone="light" />
            <div>
              <h2>{asideTitle}</h2>
              <p style={{ marginBlockStart: '1rem' }}>{asideBody}</p>
            </div>
            <p className="small" style={{ color: 'var(--sage)' }}>
              الأسعار والتوافر يُعرضان بحسب الفرع المحدد.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
