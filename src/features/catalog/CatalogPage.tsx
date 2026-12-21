import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useCatalogue } from "./useCatalogue";
import { useCatalogFilters } from "./useCatalogFilters";
import { CatalogFilters } from "./CatalogFilters";
import { ProductGrid } from "../../components/ProductGrid";
import { EmptyState } from "../../components/EmptyState";
import { useBranch } from "../branch/BranchProvider";
import { useAddToCart } from "../cart/useAddToCart";
import { useUi } from "../ui/UiProvider";
import type { SortKey } from "./catalogTypes";

const PAGE_SIZE = 12;

export function CatalogPage() {
  const {
    entries,
    categories,
    manufacturers,
    isLoading,
    isEmpty,
    isError,
    refetch,
  } = useCatalogue();
  const { branchId, branch } = useBranch();
  const { openBranchPrompt } = useUi();
  const addToCart = useAddToCart();
  const {
    state,
    results,
    toggle,
    setPrescriptionOnly,
    setBranchOnly,
    setSort,
    reset,
  } = useCatalogFilters(entries, branchId);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [term, setTerm] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCount =
    state.forms.length +
    state.makers.length +
    (state.prescriptionOnly ? 1 : 0) +
    (state.branchOnly ? 1 : 0);

  const searched = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (query.length === 0) {
      return results;
    }
    return results.filter((entry) =>
      [
        entry.product.name,
        entry.product.manufacturer,
        entry.product.activeIngredient,
        entry.product.strength,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [results, term]);

  const shown = searched.slice(0, visible);

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; remove: () => void }[] = [];
    for (const key of state.forms) {
      const category = categories.find((item) => item.key === key);
      chips.push({
        key: `form-${key}`,
        label: category?.label ?? key,
        remove: () => toggle("forms", key),
      });
    }
    for (const maker of state.makers) {
      chips.push({
        key: `maker-${maker}`,
        label: maker,
        remove: () => toggle("makers", maker),
      });
    }
    if (state.prescriptionOnly) {
      chips.push({
        key: "rx",
        label: "بوصفة طبية فقط",
        remove: () => setPrescriptionOnly(false),
      });
    }
    if (state.branchOnly) {
      chips.push({
        key: "branch",
        label: "متوفر في فرعي",
        remove: () => setBranchOnly(false),
      });
    }
    return chips;
  }, [
    state.forms,
    state.makers,
    state.prescriptionOnly,
    state.branchOnly,
    categories,
    toggle,
    setPrescriptionOnly,
    setBranchOnly,
  ]);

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
                setTerm(event.target.value);
                setVisible(PAGE_SIZE);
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
            <strong>{searched.length}</strong> منتج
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
              onClick={() => setFiltersOpen(true)}
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal size={15} strokeWidth={1.8} />
              التصفية
              {activeCount > 0 ? (
                <span className="catalog__badge">{activeCount}</span>
              ) : null}
            </button>

            <label className="catalog__sort">
              ترتيب
              <select
                className="select"
                value={state.sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
              >
                <option value="newest">الأحدث</option>
                <option value="price-asc">السعر: من الأقل</option>
                <option value="price-desc">السعر: من الأعلى</option>
                <option value="name">الاسم أبجديًا</option>
              </select>
            </label>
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

        <div className="catalog">
          <div
            className={`catalog__filters${filtersOpen ? " catalog__filters--open" : ""}`}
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
              <CatalogFilters
                categories={categories}
                manufacturers={manufacturers}
                selectedForms={state.forms}
                selectedMakers={state.makers}
                prescriptionOnly={state.prescriptionOnly}
                inBranchOnly={state.branchOnly}
                onToggleForm={(key) => toggle("forms", key)}
                onToggleMaker={(maker) => toggle("makers", maker)}
                onPrescriptionChange={setPrescriptionOnly}
                onBranchOnlyChange={setBranchOnly}
                onReset={reset}
                hasBranch={branchId !== null}
              />
              <button
                type="button"
                className="btn btn--block catalog__filters-apply"
                onClick={() => setFiltersOpen(false)}
              >
                عرض النتائج
              </button>
            </div>
          </div>

          <div className="catalog__results">
            {isLoading ? (
              <div className="product-grid product-grid--4">
                {[0, 1, 2, 3, 4, 5].map((key) => (
                  <div key={key} className="skeleton product-card-skeleton" />
                ))}
              </div>
            ) : null}

            {!isLoading && isError ? (
              <div className="notice" role="alert">
                تعذر تحميل المنتجات من الخادم. اتأكد من الاتصال وحاول تاني.
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => refetch()}
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : null}
            {!isLoading && !isError && isEmpty ? (
              <EmptyState
                eyebrow="الكتالوج"
                title="الكتالوج فارغ الآن"
                body="لم تُنشر منتجات بعد. تظهر المنتجات هنا مباشرة بعد إضافتها إلى الكتالوج من إدارة الصيدلية."
              />
            ) : null}

            {!isLoading && !isError && !isEmpty && searched.length === 0 ? (
              <EmptyState
                eyebrow="لا نتائج"
                title="لا يوجد منتج مطابق"
                body="جرّب تعديل كلمة البحث أو إزالة بعض الفلاتر أو تغيير الفرع المحدد."
                action={
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setTerm("");
                      reset();
                    }}
                  >
                    مسح البحث والتصفية
                  </button>
                }
              />
            ) : null}

            {shown.length > 0 ? (
              <ProductGrid
                entries={shown}
                branchId={branchId}
                onAdd={(id) => void addToCart(id)}
              />
            ) : null}

            {searched.length > visible ? (
              <div className="catalog__more">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setVisible((current) => current + PAGE_SIZE)}
                >
                  عرض المزيد ({searched.length - visible})
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
