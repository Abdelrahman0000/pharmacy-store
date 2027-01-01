import { Link } from 'react-router-dom';

export function Wordmark({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <Link to="/" className={`wordmark wordmark--${tone}`} aria-label="Pharmora — الصفحة الرئيسية">
      <img className="wordmark__mark" src="/pharmora-logo.svg" alt="" />
    </Link>
  );
}
