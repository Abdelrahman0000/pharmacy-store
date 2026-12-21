import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { buildEntry, type CatalogueEntry, type CategorySummary } from "./useCatalogue";
import { useProductFilter } from "./useProductFilter";
import { FilterPanel } from "./FilterPanel";
import { usePresence } from "../ui/usePresence";
import { ProductGrid } from "../../components/ProductGrid";
import { EmptyState } from "../../components/EmptyState";
import { useBranch } from "../branch/BranchProvider";
import { useAddToCart } from "../cart/useAddToCart";
import { useUi } from "../ui/UiProvider";
import { categoryArt } from "../../lib/categories";
import { toNumber } from "../../lib/format";
import type { SortKey } from "./catalogTypes";
import type { ProductFilterParams } from "../../types/api";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "الأحدث" },
  { key: "price-asc", label: "الأرخص" },
  { key: "price-desc", label: "الأغلى" },
  { key: "name", label: "أبجديًا" },
];

const PAGE_SIZE = 12;
const MAX_LIMIT = 60;

export function CatalogPage() {
  const { branchId, branch } = useBranch();
  const { openBranchPrompt } = useUi();
  const addToCart = useAddToCart();
  const [term, setTerm] = useState("");
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maker, setMaker] = useState<string | null>(null);
  const [prescriptionOnly, setPrescriptionOnly] = useState(false);
  const [branchOnly, setBranchOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("newest");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const sheet = usePresence(filtersOpen, 260);
  const [panelOpen, setPanelOpen] = useState(true);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(term.trim()), 300);

    return () => clearTimeout(timer);
  }, [term]);

  const params = useMemo<ProductFilterParams>(
    () => ({
      q: query.length > 0 ? query : undefined,
      category: selectedCategories.length > 0 ? selectedCategories.join(",") : undefined,
      manufacturer: maker ?? undefined,
      prescription: prescriptionOnly ? "true" : undefined,
      availability: branchOnly && branchId !== null ? "inBranch" : undefined,
      branchId: branchId ?? undefined,
      minPrice: priceRange?.min,
      maxPrice: priceRange?.max,
      sort,
      limit: Math.min(limit, MAX_LIMIT),
      page: 1,
    }),
    [query, selectedCategories, maker, prescriptionOnly, branchOnly, branchId, priceRange, sort, limit],
  );

  const filter = useProductFilter(params);
  const data = filter.data;

  const entries = useMemo<CatalogueEntry[]>(
    () =>
      (data?.data ?? []).map((product) =>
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
    [data],
  );

  const categories = useMemo<CategorySummary[]>(
    () =>
      (data?.facets.categories ?? []).map((category) => ({
        key: category.key,
        label: category.nameAr,
        image: categoryArt(category.key),
        count: category.count,
      })),
    [data],
  );

  const manufacturers = data?.facets.manufacturers ?? [];
  const total = data?.meta.total ?? 0;
  const priceBounds = useMemo(() => {
    const min = data?.facets.price.min;
    const max = data?.facets.price.max;
    if (min === null || max === null || min === undefined || max === undefined) {
      return null;
    }
    return { min: Math.floor(min), max: Math.ceil(max) };
  }, [data]);
  const priceValue = priceRange ?? priceBounds;
  const hasFilters =
    query.length > 0 ||
    selectedCategories.length > 0 ||
    maker !== null ||
    prescriptionOnly ||
    branchOnly ||
    priceRange !== null;

  const activeCount =
    selectedCategories.length +
    (maker !== null ? 1 : 0) +
    (prescriptionOnly ? 1 : 0) +
    (branchOnly ? 1 : 0) +
    (priceRange !== null ? 1 : 0);

  const toggleCategory = (key: string) => {
    setLimit(PAGE_SIZE);
    setSelectedCategories((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  const changeMaker = (value: string | null) => {
    setLimit(PAGE_SIZE);
    setMaker(value);
  };

  const changePrescription = (value: boolean) => {
    setLimit(PAGE_SIZE);
    setPrescriptionOnly(value);
  };

  const changeBranchOnly = (value: boolean) => {
    setLimit(PAGE_SIZE);
    setBranchOnly(value);
  };

  const changeSort = (value: SortKey) => {
    setLimit(PAGE_SIZE);
    setSort(value);
  };

  const reset = () => {
    setTerm("");
    setQuery("");
    setSelectedCategories([]);
    setMaker(null);
    setPrescriptionOnly(false);
    setBranchOnly(false);
    setPriceRange(null);
    setSort("newest");
    setLimit(PAGE_SIZE);
  };

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; remove: () => void }[] = [];

    for (const key of selectedCategories) {
      const category = categories.find((item) => item.key === key);
      chips.push({
        key: `category-${key}`,
        label: category?.label ?? key,
        remove: () => toggleCategory(key),
      });
    }

    if (maker !== null) {
      chips.push({ key: "maker", label: maker, remove: () => changeMaker(null) });
    }

    if (prescriptionOnly) {
      chips.push({
        key: "rx",
        label: "بوصفة طبية فقط",
        remove: () => changePrescription(false),
      });
    }

    if (branchOnly) {
      chips.push({
        key: "branch",
        label: "متوفر في فرعي",
        remove: () => changeBranchOnly(false),
      });
    }

    if (priceRange !== null) {
      chips.push({
        key: "price",
        label: `السعر: ${Math.round(priceRange.min)} - ${Math.round(priceRange.max)} ج.م`,
        remove: () => {
          setLimit(PAGE_SIZE);
          setPriceRange(null);
        },
      });
    }

    return chips;
  }, [selectedCategories, categories, maker, prescriptionOnly, branchOnly, priceRange]);

  useEffect(() => {
    if (!filtersOpen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFiltersOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [filtersOpen]);

  const showSkeleton = filter.isPending;
  const showError = filter.isError;
  const isEmptyCatalogue = !showSkeleton && !showError && total === 0 && !hasFilters;
  const noResults = !showSkeleton && !showError && total === 0 && hasFilters;
  const canLoadMore = total > entries.length && limit < MAX_LIMIT;

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">المنتجات</span>
        </nav>

        <header className="page-head catalog-head">
          <div className="catalog-head__text">
            <h1>تصفح المنتجات</h1>
            <p>
              كل منتج في Pharmora مرتبط بفرع يبيعه بسعره الخاص. اختر فرعك لترى
              السعر الدقيق والتوافر، أو تصفّح الأسعار المتاحة في كل الفروع.
            </p>
          </div>

          <form
            className="catalog-search"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <Search size={17} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="search"
              value={term}
              onChange={(event) => {
                setLimit(PAGE_SIZE);
                setTerm(event.target.value);
              }}
              placeholder="ابحث باسم المنتج أو الشركة..."
              aria-label="ابحث في المنتجات"
            />
            {term.length > 0 ? (
              <button
                type="button"
                className="catalog-search__clear"
                onClick={() => setTerm("")}
                aria-label="مسح البحث"
              >
                <X size={15} strokeWidth={1.8} />
              </button>
            ) : null}
          </form>
        </header>

        <div className="catalog__toolbar">
          <div className="catalog__count">
            <strong>{total}</strong> منتج
            {branch ? (
              <>
                <span className="catalog__dot" aria-hidden="true" />
                الفرع الحالي: <strong>{branch.name}</strong>
                <button
                  type="button"
                  className="link catalog__branch-change"
                  onClick={openBranchPrompt}
                >
                  تغيير
                </button>
              </>
            ) : (
              <button
                type="button"
                className="link catalog__branch-change"
                onClick={openBranchPrompt}
              >
                اختر فرعك لعرض السعر الدقيق
              </button>
            )}
          </div>

          <div className="catalog__tools">
            <button
              type="button"
              className="btn btn--ghost btn--sm catalog__filters-toggle"
              onClick={() => {
                if (window.matchMedia("(max-width: 1000px)").matches) {
                  setFiltersOpen(true);
                  return;
                }
                setPanelOpen((open) => !open);
              }}
              aria-expanded={filtersOpen || panelOpen}
              aria-controls="catalog-filters"
            >
              <SlidersHorizontal size={15} strokeWidth={1.8} />
              التصفية
              {activeCount > 0 ? (
                <span className="catalog__badge">{activeCount}</span>
              ) : null}
            </button>

            <div className="sort-switch" role="group" aria-label="ترتيب النتائج">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`sort-switch__btn${sort === option.key ? " is-active" : ""}`}
                  aria-pressed={sort === option.key}
                  onClick={() => changeSort(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeCount > 0 ? (
          <div className="chips catalog__chips">
            {activeChips.map((chip) => (
              <span key={chip.key} className="chip">
                {chip.label}
                <button
                  type="button"
                  onClick={chip.remove}
                  aria-label={`إزالة ${chip.label}`}
                >
                  <X size={12} strokeWidth={2.2} />
                </button>
              </span>
            ))}
            <button
              type="button"
              className="link catalog__chips-reset"
              onClick={reset}
            >
              مسح الكل
            </button>
          </div>
        ) : null}

        <div className={`catalog${panelOpen ? "" : " catalog--panel-closed"}`}>
          <div
            id="catalog-filters"
            className={`catalog__filters${sheet.mounted ? " is-mounted" : ""}${sheet.state === "open" ? " is-open" : ""}`}
          >
            <button
              type="button"
              className="catalog__filters-scrim"
              aria-label="إغلاق التصفية"
              onClick={() => setFiltersOpen(false)}
            />
            <div className="catalog__filters-panel">
              <div className="catalog__filters-head">
                <span>تصفية النتائج</span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="إغلاق"
                >
                  <X size={17} strokeWidth={1.8} />
                </button>
              </div>
              <FilterPanel
                categories={categories}
                manufacturers={manufacturers}
                priceBounds={priceBounds}
                priceValue={priceValue}
                selectedCategories={selectedCategories}
                selectedMaker={maker}
                prescriptionOnly={prescriptionOnly}
                inBranchOnly={branchOnly}
                hasBranch={branchId !== null}
                activeCount={activeCount}
                resultCount={total}
                onToggleCategory={toggleCategory}
                onMakerChange={changeMaker}
                onPrescriptionChange={changePrescription}
                onBranchOnlyChange={changeBranchOnly}
                onPriceChange={(next) => {
                  setLimit(PAGE_SIZE);
                  setPriceRange(next);
                }}
                onReset={reset}
                onApply={() => setFiltersOpen(false)}
              />
            </div>
          </div>

          <div className="catalog__results">
            {showSkeleton ? (
              <div className="product-grid product-grid--4">
                {[0, 1, 2, 3, 4, 5].map((key) => (
                  <div key={key} className="skeleton product-card-skeleton" />
                ))}
              </div>
            ) : null}

            {showError ? (
              <div className="notice" role="alert">
                تعذر تحميل المنتجات من الخادم. اتأكد من الاتصال وحاول تاني.
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void filter.refetch()}
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : null}

            {isEmptyCatalogue ? (
              <EmptyState
                eyebrow="الكتالوج"
                title="الكتالوج فارغ الآن"
                body="لم تُنشر منتجات بعد. تظهر المنتجات هنا مباشرة بعد إضافتها إلى الكتالوج من إدارة الصيدلية."
              />
            ) : null}

            {noResults ? (
              <EmptyState
                eyebrow="لا نتائج"
                title="لا يوجد منتج مطابق"
                body="جرّب تعديل كلمة البحث أو إزالة بعض الفلاتر أو تغيير الفرع المحدد."
                action={
                  <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>
                    مسح البحث والتصفية
                  </button>
                }
              />
            ) : null}

            {entries.length > 0 ? (
              <ProductGrid
                entries={entries}
                branchId={branchId}
                onAdd={(id) => void addToCart(id)}
              />
            ) : null}

            {canLoadMore ? (
              <div className="catalog__more">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setLimit((current) => Math.min(current + PAGE_SIZE, MAX_LIMIT))}
                >
                  عرض المزيد ({total - entries.length})
                </button>
              </div>
            ) : null}

            {entries.length > 0 && total > entries.length && limit >= MAX_LIMIT ? (
              <p className="catalog__count">
                تُعرض أول {entries.length} منتج من {total}. ضيّق النتائج بالتصفية أو البحث.
              </p>
            ) : null}
          </div>
        </div>

        <div className="catalog-mobile-bar">
          <button
            type="button"
            className="catalog-mobile-bar__btn"
            onClick={() => setFiltersOpen(true)}
            aria-controls="catalog-filters"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal size={17} strokeWidth={1.8} />
            التصفية
            {activeCount > 0 ? <span className="catalog__badge">{activeCount}</span> : null}
          </button>
        </div>
      </div>
    </div>
  );
}
