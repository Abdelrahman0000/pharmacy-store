import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCatalogue } from "../catalog/useCatalogue";

function countLabel(count: number): string {
  if (count === 1) {
    return "منتج واحد";
  }
  if (count === 2) {
    return "منتجان";
  }
  if (count <= 10) {
    return `${count} منتجات`;
  }
  return `${count} منتج`;
}

export function CategoryDiscovery() {
  const { categories, isLoading, isError, isEmpty, refetch } = useCatalogue();
  const visible = categories.slice(0, 6);

  return (
    <section className="section categories" aria-labelledby="categories-title">
      <div className="container container--wide">
        <div className="categories__head">
          <div className="categories__title">
            <p className="eyebrow">الأقسام</p>
            <h2 id="categories-title">تصفح الأقسام</h2>
          </div>
          <p className="categories__intro">
            كل قسم يجمع منتجات Pharmora حسب الاستخدام — من المسكنات وخوافض
            الحرارة إلى العناية بالبشرة والمستلزمات الطبية — لتوصل إلى ما تحتاجه
            بخطوة واحدة.
          </p>
          <Link to="/categories" className="link categories__all">
            عرض جميع الأقسام
            <ArrowLeft size={15} strokeWidth={1.8} />
          </Link>
        </div>

        {isLoading ? (
          <div className="categories__grid">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="category-tile skeleton" />
            ))}
          </div>
        ) : null}

        {!isLoading && isError ? (
          <div className="notice" role="alert">
            <span>تعذر تحميل الأقسام من الخادم. اتأكد من الاتصال وحاول تاني.</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => refetch()}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : null}

        {!isLoading && !isError && (isEmpty || visible.length === 0) ? (
          <div className="categories__empty">
            <p>
              لم تُضف منتجات إلى الكتالوج بعد. تظهر الأقسام تلقائيًا مع أول منتج
              يُنشر.
            </p>
          </div>
        ) : null}

        {!isError && visible.length > 0 ? (
        <div className="categories__grid">
          {visible.map((category, index) => (
            <Link
              key={category.key}
              to={`/categories/${category.key}`}
              className={`category-tile category-tile--${index + 1}`}
            >
              <div className="category-tile__media">
                <img
                  src={category.image}
                  alt=""
                  width={320}
                  height={320}
                  loading={index < 6 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
              <div className="category-tile__body">
                <span className="category-tile__label">{category.label}</span>
                <span className="category-tile__count">
                  {countLabel(category.count)}
                </span>
              </div>
            </Link>
          ))}
        </div>
        ) : null}
      </div>
    </section>
  );
}
