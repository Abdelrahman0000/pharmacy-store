import { Link } from 'react-router-dom';

export function Wordmark({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <Link to="/" className={`wordmark wordmark--${tone}`} aria-label="Pharmora — الصفحة الرئيسية">
      <svg className="wordmark__mark" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <rect width="40" height="40" rx="5" fill="currentColor" />
        <path
          d="M16.4 10.5h5.9a6.6 6.6 0 0 1 0 13.2h-5.9"
          fill="none"
          stroke="var(--mark-fg, #F7F5EF)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M16.4 10.5v19" fill="none" stroke="var(--mark-fg, #F7F5EF)" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="10.4" cy="28.6" r="2" fill="#A9BBAA" />
      </svg>
      <span className="wordmark__text">
        <span className="wordmark__latin">PHARMORA</span>
        <span className="wordmark__arabic">فارمورا</span>
      </span>
    </Link>
  );
}
