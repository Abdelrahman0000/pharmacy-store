import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalogue } from '../catalog/useCatalogue';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { normalizeArabicDigits } from '../../lib/format';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [draft, setDraft] = useState<string | null>(null);
  const term = draft ?? initial;
  const { entries, isLoading } = useCatalogue();
  const { branchId } = useBranch();
  const addToCart = useAddToCart();

  const query = normalizeArabicDigits(initial.trim().toLowerCase());

  const results = useMemo(() => {
    if (query.length === 0) {
      return [];
    }
    return entries.filter((entry) => {
      const product = entry.product;
      return [product.name, product.activeIngredient, product.manufacturer, product.barcode ?? '', product.dosageForm]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }, [entries, query]);

  return (
    <div className="page">
      <div className="container container--wide">
        <header className="page-head">
          <h1>البحث</h1>
          <form
            className="header-search header-search--mobile"
            onSubmit={(event) => {
              event.preventDefault();
              setParams(term.trim() ? { q: term.trim() } : {});
              setDraft(null);
            }}
            role="search"
          >
            <Search size={16} strokeWidth={1.7} />
            <input
              type="search"
              value={term}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="ابحث بالاسم، المادة الفعالة، الشركة أو الباركود"
              aria-label="ابحث في الكتالوج"
            />
          </form>
          <p>
            البحث يجري على كامل الكتالوج المحمّل من الخادم، لأن الواجهة الخلفية لا توفّر نقطة بحث نصية بعد.
            النتائج تعرض كل المنتجات المطابقة، بأسعارها حسب الفرع.
          </p>
        </header>

        {isLoading ? <div className="skeleton" style={{ height: '16rem' }} /> : null}

        {!isLoading && query.length > 0 ? (
          <p className="catalog__count" style={{ marginBlockEnd: '1.5rem' }}>
            {results.length} نتيجة عن «{initial.trim()}»
          </p>
        ) : null}

        {!isLoading && query.length > 0 && results.length === 0 ? (
          <EmptyState
            title="لا نتائج مطابقة"
            body="جرّب كلمة أقصر، أو اسم المادة الفعالة، أو اسم الشركة المصنّعة."
          />
        ) : null}

        {results.length > 0 ? (
          <ProductGrid entries={results} branchId={branchId} onAdd={(id) => void addToCart(id)} />
        ) : null}

        {query.length === 0 && !isLoading ? (
          <EmptyState
            eyebrow="ابدأ البحث"
            title="اكتب اسم المنتج أو المادة الفعالة"
            body="يمكنك البحث بالاسم التجاري، المادة الفعالة، الشركة المصنّعة، أو الباركود."
          />
        ) : null}
      </div>
    </div>
  );
}
