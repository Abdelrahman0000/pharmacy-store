import type { CategorySummary } from './useCatalogue';

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name';

type CatalogFiltersProps = {
  categories: CategorySummary[];
  manufacturers: { name: string; count: number }[];
  selectedCategories: string[];
  selectedMaker: string | null;
  prescriptionOnly: boolean;
  inBranchOnly: boolean;
  onToggleCategory: (key: string) => void;
  onMakerChange: (maker: string | null) => void;
  onPrescriptionChange: (value: boolean) => void;
  onBranchOnlyChange: (value: boolean) => void;
  onReset: () => void;
  hasBranch: boolean;
};

export function CatalogFilters({
  categories,
  manufacturers,
  selectedCategories,
  selectedMaker,
  prescriptionOnly,
  inBranchOnly,
  onToggleCategory,
  onMakerChange,
  onPrescriptionChange,
  onBranchOnlyChange,
  onReset,
  hasBranch,
}: CatalogFiltersProps) {
  const activeCount = selectedCategories.length + (selectedMaker ? 1 : 0) + (prescriptionOnly ? 1 : 0) + (inBranchOnly ? 1 : 0);

  return (
    <aside className="filters" aria-label="تصفية المنتجات">
      <div className="filters__group" style={{ gridAutoFlow: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="filters__title">التصفية</span>
        {activeCount > 0 ? (
          <button type="button" className="small muted" onClick={onReset} style={{ textDecoration: 'underline' }}>
            مسح ({activeCount})
          </button>
        ) : null}
      </div>

      <div className="filters__group">
        <span className="filters__title">القسم</span>
        {categories.map((category) => (
          <label key={category.key} className="filters__option">
            <input
              type="checkbox"
              checked={selectedCategories.includes(category.key)}
              onChange={() => onToggleCategory(category.key)}
            />
            <span>{category.label}</span>
            <span className="filters__count">{category.count}</span>
          </label>
        ))}
      </div>

      <div className="filters__group">
        <span className="filters__title">الشركة</span>
        <select
          className="select"
          value={selectedMaker ?? ''}
          onChange={(event) => onMakerChange(event.target.value || null)}
          aria-label="تصفية حسب الشركة"
        >
          <option value="">كل الشركات</option>
          {manufacturers.map((maker) => (
            <option key={maker.name} value={maker.name}>
              {maker.name} ({maker.count})
            </option>
          ))}
        </select>
      </div>

      <div className="filters__group">
        <span className="filters__title">خيارات</span>
        <label className="filters__option">
          <input type="checkbox" checked={prescriptionOnly} onChange={(event) => onPrescriptionChange(event.target.checked)} />
          <span>بوصفة طبية فقط</span>
        </label>
        <label className="filters__option">
          <input
            type="checkbox"
            checked={inBranchOnly}
            onChange={(event) => onBranchOnlyChange(event.target.checked)}
            disabled={!hasBranch}
          />
          <span>متوفر في فرعي</span>
        </label>
        {!hasBranch ? <span className="field__hint">اختر فرعًا لتفعيل هذا الخيار.</span> : null}
      </div>
    </aside>
  );
}
