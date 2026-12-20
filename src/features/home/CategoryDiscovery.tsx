import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCatalogue } from '../catalog/useCatalogue';

export function CategoryDiscovery() {
  const { categories, isLoading } = useCatalogue();
  const visible = categories.slice(0, 6);

  return (
    <section className="section categories" aria-labelledby="categories-title">
      <div className="container container--wide">
        <div className="categories__head">
          <div>
            <p className="eyebrow">الأقسام</p>
            <h2 id="categories-title">اكتشف عالم العناية</h2>
          </div>
          <p className="categories__intro">
            كل قسم يجمع شكلًا دوائيًا واحدًا من كتالوج Pharmora، لتصل إلى ما تحتاجه بخطوة واحدة.
          </p>
          <Link to="/categories" className="link categories__all">
            كل الأقسام
            <ArrowLeft size={15} strokeWidth={1.7} />
          </Link>
        </div>

        {isLoading ? (
          <div className="categories__grid">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="category-tile skeleton" />
            ))}
          </div>
        ) : null}

        {!isLoading && visible.length === 0 ? (
          <div className="categories__empty">
            <p>لم تُضف منتجات إلى الكتالوج بعد. تظهر الأقسام تلقائيًا مع أول منتج يُنشر.</p>
          </div>
        ) : null}

        <div className="categories__grid">
          {visible.map((category, index) => (
            <Link
              key={category.key}
              to={`/categories/${category.key}`}
              className={`category-tile category-tile--${index + 1}`}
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
    </section>
  );
}
