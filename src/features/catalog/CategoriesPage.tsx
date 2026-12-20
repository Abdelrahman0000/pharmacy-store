import { Link } from 'react-router-dom';
import { useCatalogue } from './useCatalogue';
import { EmptyState } from '../../components/EmptyState';

export function CategoriesPage() {
  const { categories, isLoading } = useCatalogue();

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">الأقسام</span>
        </nav>
        <header className="page-head">
          <h1>الأقسام</h1>
          <p>
            أقسام Pharmora مبنية على شكل الدواء المسجّل في الكتالوج: أقراص، كبسولات، شراب، كريمات، قطرات
            وبخاخات. تظهر الأقسام التي تحتوي منتجات منشورة فقط.
          </p>
        </header>

        {isLoading ? <div className="skeleton" style={{ height: '18rem' }} /> : null}

        {!isLoading && categories.length === 0 ? (
          <EmptyState title="لا أقسام بعد" body="تظهر الأقسام تلقائيًا مع أول منتج يُضاف إلى الكتالوج." />
        ) : null}

        <div className="categories__grid">
          {categories.map((category, index) => (
            <Link
              key={category.key}
              to={`/categories/${category.key}`}
              className={`category-tile category-tile--${(index % 6) + 1}`}
            >
              <div className="category-tile__media">
                <img src={category.image} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="category-tile__body">
                <span className="category-tile__label">{category.label}</span>
                <span className="category-tile__count">{category.count} منتج</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
