import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="container">
        <div className="panel" style={{ justifyItems: 'start', gap: '1.2rem' }}>
          <p className="eyebrow eyebrow--plain">404</p>
          <h1 style={{ fontSize: 'var(--step-5)' }}>هذه الصفحة غير موجودة.</h1>
          <p className="muted">قد يكون الرابط قديمًا أو أن الصفحة نُقلت.</p>
          <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn--sm">
              الصفحة الرئيسية
            </Link>
            <Link to="/products" className="btn btn--ghost btn--sm">
              الكتالوج
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
