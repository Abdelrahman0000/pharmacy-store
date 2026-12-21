import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { buildEntry } from '../catalog/useCatalogue';
import { useProductFilter } from '../catalog/useProductFilter';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { toNumber } from '../../lib/format';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [draft, setDraft] = useState<string | null>(null);
  const term = draft ?? initial;
  const { branchId } = useBranch();
  const addToCart = useAddToCart();
  const query = initial.trim();

  const filter = useProductFilter({
    q: query.length > 0 ? query : undefined,
    branchId: branchId ?? undefined,
    limit: 60,
  });

  const entries = useMemo(
    () =>
      query.length === 0
        ? []
        : (filter.data?.data ?? []).map((product) =>
            buildEntry(
              product,
              product.offers.map((offer) => ({
                branchProductId: offer.branchProductId,
                branchId: offer.branchId,
                branchName: offer.branchName,
                price: toNumber(offer.price),
              })),
            ),
          ),
    [filter.data, query],
  );

  const total = query.length === 0 ? 0 : (filter.data?.meta.total ?? 0);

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
            البحث يجري على الخادم في الاسم والمادة الفعالة والشركة المصنّعة والباركود، والنتائج تعرض
            أسعارها حسب الفرع.
          </p>
        </header>

        {filter.isPending && query.length > 0 ? (
          <div className="skeleton" style={{ height: '16rem' }} />
        ) : null}

        {filter.isError && query.length > 0 ? (
          <div className="notice" role="alert">
            تعذر تحميل نتائج البحث من الخادم. اتأكد من الاتصال وحاول تاني.
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void filter.refetch()}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : null}

        {!filter.isPending && !filter.isError && query.length > 0 ? (
          <p className="catalog__count" style={{ marginBlockEnd: '1.5rem' }}>
            {total} نتيجة عن «{query}»
          </p>
        ) : null}

        {!filter.isPending && !filter.isError && query.length > 0 && total === 0 ? (
          <EmptyState
            title="لا نتائج مطابقة"
            body="جرّب كلمة أقصر، أو اسم المادة الفعالة، أو اسم الشركة المصنّعة."
          />
        ) : null}

        {entries.length > 0 ? (
          <ProductGrid entries={entries} branchId={branchId} onAdd={(id) => void addToCart(id)} />
        ) : null}
      </div>
    </div>
  );
}
