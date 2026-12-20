import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Wordmark } from '../../components/Wordmark';

type AuthShellProps = {
  title: string;
  lead: string;
  asideTitle: string;
  asideBody: string;
  asidePoints?: string[];
  note?: string;
  children: ReactNode;
};

export function AuthShell({ title, lead, asideTitle, asideBody, asidePoints = [], note, children }: AuthShellProps) {
  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-grid">
          <div className="auth-card">
            <div className="auth-card__head">
              <p className="eyebrow eyebrow--plain">حساب Pharmora</p>
              <h1>{title}</h1>
              <p className="auth-card__lead">{lead}</p>
            </div>

            <div className="auth-note">
              <h2>{asideTitle}</h2>
              <p>{note ?? asideBody}</p>
              {asidePoints.length > 0 ? (
                <div className="auth-note__chips">
                  {asidePoints.map((point) => (
                    <span className="auth-note__chip" key={point}>
                      <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                      {point}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {children}
          </div>

          <aside className="auth-aside">
            <Wordmark tone="light" />
            <div className="auth-aside__body">
              <h2>{asideTitle}</h2>
              <p className="auth-aside__lead">{asideBody}</p>
              {asidePoints.length > 0 ? (
                <ul className="auth-aside__list">
                  {asidePoints.map((point) => (
                    <li className="auth-aside__item" key={point}>
                      <span className="auth-aside__icon">
                        <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <p className="auth-aside__foot">الأسعار والتوافر يُعرضان بحسب الفرع المحدد.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
