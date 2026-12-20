import type { CategorySummary } from './useCatalogue';

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name';

type CatalogFiltersProps = {
  categories: CategorySummary[];
  manufacturers: string[];
  selectedForms: string[];
  selectedMakers: string[];
  prescriptionOnly: boolean;
  inBranchOnly: boolean;
  onToggleForm: (key: string) => void;
  onToggleMaker: (maker: string) => void;
  onPrescriptionChange: (value: boolean) => void;
  onBranchOnlyChange: (value: boolean) => void;
  onReset: () => void;
  hasBranch: boolean;
};

export function CatalogFilters({
  categories,
  manufacturers,
  selectedForms,
  selectedMakers,
  prescriptionOnly,
  inBranchOnly,
  onToggleForm,
  onToggleMaker,
  onPrescriptionChange,
  onBranchOnlyChange,
  onReset,
  hasBranch,
}: CatalogFiltersProps) {
  const activeCount = selectedForms.length + selectedMakers.length + (prescriptionOnly ? 1 : 0) + (inBranchOnly ? 1 : 0);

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
              checked={selectedForms.includes(category.key)}
              onChange={() => onToggleForm(category.key)}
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
          value={selectedMakers[0] ?? ''}
          onChange={(event) => {
            if (selectedMakers.length > 0) {
              onToggleMaker(selectedMakers[0]);
            }
            if (event.target.value) {
              onToggleMaker(event.target.value);
            }
          }}
          aria-label="تصفية حسب الشركة"
        >
          <option value="">كل الشركات</option>
          {manufacturers.map((maker) => (
            <option key={maker} value={maker}>
              {maker}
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
