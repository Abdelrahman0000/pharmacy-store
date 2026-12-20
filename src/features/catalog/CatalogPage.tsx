import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalogue } from './useCatalogue';
import { useCatalogFilters } from './useCatalogFilters';
import { CatalogFilters } from './CatalogFilters';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { useUi } from '../ui/UiProvider';
import type { SortKey } from './catalogTypes';

const PAGE_SIZE = 12;

export function CatalogPage() {
  const { entries, categories, manufacturers, isLoading, isEmpty } = useCatalogue();
  const { branchId, branch } = useBranch();
  const { openBranchPrompt } = useUi();
  const addToCart = useAddToCart();
  const { state, results, toggle, setPrescriptionOnly, setBranchOnly, setSort, reset } = useCatalogFilters(entries, branchId);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const shown = results.slice(0, visible);

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">اكتشف المنتجات</span>
        </nav>

        <header className="page-head">
          <h1>اكتشف المنتجات</h1>
          <p>
            كل منتج في Pharmora مرتبط بفرع يبيعه بسعره الخاص. اختر فرعك لترى السعر الدقيق والتوافر، أو تصفّح
            الأسعار المتاحة في كل الفروع.
          </p>
          <div className="catalog__toolbar">
            <div className="catalog__count">
              {branch ? (
                <>
                  الفرع الحالي: <strong>{branch.name}</strong>{' '}
                  <button type="button" className="link" style={{ marginInlineStart: '0.5rem' }} onClick={openBranchPrompt}>
                    تغيير
                  </button>
                </>
              ) : (
                <button type="button" className="link" onClick={openBranchPrompt}>
                  اختر فرعك لعرض السعر الدقيق
                </button>
              )}
            </div>
            <label className="catalog__sort">
              ترتيب
              <select className="select" value={state.sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                <option value="newest">الأحدث</option>
                <option value="price-asc">السعر: من الأقل</option>
                <option value="price-desc">السعر: من الأعلى</option>
                <option value="name">الاسم أبجديًا</option>
              </select>
            </label>
          </div>
        </header>

        <div className="catalog">
          <CatalogFilters
            categories={categories}
            manufacturers={manufacturers}
            selectedForms={state.forms}
            selectedMakers={state.makers}
            prescriptionOnly={state.prescriptionOnly}
            inBranchOnly={state.branchOnly}
            onToggleForm={(key) => toggle('forms', key)}
            onToggleMaker={(maker) => toggle('makers', maker)}
            onPrescriptionChange={setPrescriptionOnly}
            onBranchOnlyChange={setBranchOnly}
            onReset={reset}
            hasBranch={branchId !== null}
          />

          <div>
            <p className="catalog__count" style={{ marginBlockEnd: '1.2rem' }}>
              {results.length} منتج
            </p>

            {isLoading ? (
              <div className="product-grid product-grid--4">
                {[0, 1, 2, 3, 4, 5].map((key) => (
                  <div key={key} className="skeleton" style={{ aspectRatio: '3 / 4' }} />
                ))}
              </div>
            ) : null}

            {!isLoading && isEmpty ? (
              <EmptyState
                eyebrow="الكتالوج"
                title="الكتالوج فارغ الآن"
                body="لم تُنشر منتجات بعد. تظهر المنتجات هنا مباشرة بعد إضافتها إلى الكتالوج من إدارة الصيدلية."
              />
            ) : null}

            {!isLoading && !isEmpty && results.length === 0 ? (
              <EmptyState
                eyebrow="لا نتائج"
                title="لا يوجد منتج مطابق للتصفية"
                body="جرّب إزالة بعض الفلاتر أو تغيير الفرع المحدد."
                action={
                  <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
                    مسح التصفية
                  </button>
                }
              />
            ) : null}

            {shown.length > 0 ? (
              <ProductGrid entries={shown} branchId={branchId} onAdd={(id) => void addToCart(id)} />
            ) : null}

            {results.length > visible ? (
              <div className="catalog__more">
                <button type="button" className="btn btn--ghost" onClick={() => setVisible((current) => current + PAGE_SIZE)}>
                  عرض المزيد ({results.length - visible})
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
