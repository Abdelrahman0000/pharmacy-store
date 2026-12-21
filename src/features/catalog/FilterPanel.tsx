import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import type { CategorySummary } from "./useCatalogue";

const VISIBLE_VALUES = 6;

export type FilterValue = {
  id: string;
  label: string;
  count: number;
  checked: boolean;
  onSelect: () => void;
};

type FilterGroupProps = {
  title: string;
  selected: number;
  defaultOpen?: boolean;
  children: ReactNode;
};

function FilterGroup({ title, selected, defaultOpen = false, children }: FilterGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={`filter-group${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="filter-group__head"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="filter-group__title">{title}</span>
        {selected > 0 ? <span className="filter-group__badge">{selected}</span> : null}
        <span className="filter-group__sign" aria-hidden="true">
          {open ? <Minus size={15} strokeWidth={2.1} /> : <Plus size={15} strokeWidth={2.1} />}
        </span>
      </button>
      {open ? <div className="filter-group__body">{children}</div> : null}
    </section>
  );
}

function FilterValues({ values }: { values: FilterValue[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? values : values.slice(0, VISIBLE_VALUES);

  return (
    <>
      <ul className="filter-values">
        {shown.map((value) => (
          <li key={value.id}>
            <label className={`filter-value${value.checked ? " is-checked" : ""}`}>
              <input type="checkbox" checked={value.checked} onChange={value.onSelect} />
              <span className="filter-value__box" aria-hidden="true" />
              <span className="filter-value__label">{value.label}</span>
              <span className="filter-value__count">{value.count}</span>
            </label>
          </li>
        ))}
      </ul>
      {values.length > VISIBLE_VALUES ? (
        <button
          type="button"
          className="filter-values__more"
          onClick={() => setAll((current) => !current)}
        >
          {all ? "عرض أقل" : `عرض الكل (${values.length})`}
        </button>
      ) : null}
    </>
  );
}

type PriceRangeProps = {
  bounds: { min: number; max: number };
  value: { min: number; max: number };
  onChange: (next: { min: number; max: number }) => void;
};

function PriceRange({ bounds, value, onChange }: PriceRangeProps) {
  const span = Math.max(bounds.max - bounds.min, 1);
  const startOffset = ((value.min - bounds.min) / span) * 100;
  const endOffset = ((value.max - bounds.min) / span) * 100;

  return (
    <div className="price-range">
      <div className="price-range__readout">
        <span>من {Math.round(value.min)} ج.م</span>
        <span>إلى {Math.round(value.max)} ج.م</span>
      </div>
      <div className="price-range__slider">
        <div className="price-range__track" aria-hidden="true">
          <span
            className="price-range__fill"
            style={{ insetInlineStart: `${startOffset}%`, insetInlineEnd: `${100 - endOffset}%` }}
          />
        </div>
        <input
          className="price-range__input"
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={1}
          value={value.min}
          aria-label="أقل سعر"
          onChange={(event) => {
            const next = Number(event.target.value);
            onChange({ min: Math.min(next, value.max), max: value.max });
          }}
        />
        <input
          className="price-range__input"
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={1}
          value={value.max}
          aria-label="أعلى سعر"
          onChange={(event) => {
            const next = Number(event.target.value);
            onChange({ min: value.min, max: Math.max(next, value.min) });
          }}
        />
      </div>
    </div>
  );
}

type FilterPanelProps = {
  categories: CategorySummary[];
  manufacturers: { name: string; count: number }[];
  priceBounds: { min: number; max: number } | null;
  priceValue: { min: number; max: number } | null;
  selectedCategories: string[];
  selectedMaker: string | null;
  prescriptionOnly: boolean;
  inBranchOnly: boolean;
  hasBranch: boolean;
  activeCount: number;
  resultCount: number;
  onToggleCategory: (key: string) => void;
  onMakerChange: (maker: string | null) => void;
  onPrescriptionChange: (value: boolean) => void;
  onBranchOnlyChange: (value: boolean) => void;
  onPriceChange: (next: { min: number; max: number } | null) => void;
  onReset: () => void;
  onApply: () => void;
};

export function FilterPanel({
  categories,
  manufacturers,
  priceBounds,
  priceValue,
  selectedCategories,
  selectedMaker,
  prescriptionOnly,
  inBranchOnly,
  hasBranch,
  activeCount,
  resultCount,
  onToggleCategory,
  onMakerChange,
  onPrescriptionChange,
  onBranchOnlyChange,
  onPriceChange,
  onReset,
  onApply,
}: FilterPanelProps) {
  const categoryValues: FilterValue[] = categories.map((category) => ({
    id: category.key,
    label: category.label,
    count: category.count,
    checked: selectedCategories.includes(category.key),
    onSelect: () => onToggleCategory(category.key),
  }));

  const makerValues: FilterValue[] = manufacturers.map((maker) => ({
    id: maker.name,
    label: maker.name,
    count: maker.count,
    checked: selectedMaker === maker.name,
    onSelect: () => onMakerChange(selectedMaker === maker.name ? null : maker.name),
  }));

  const priceChanged =
    priceBounds !== null &&
    priceValue !== null &&
    (priceValue.min > priceBounds.min || priceValue.max < priceBounds.max);

  return (
    <div className="filter-panel">
      <div className="filter-panel__head">
        <span className="filter-panel__title">التصفية</span>
        {activeCount > 0 ? (
          <button type="button" className="filter-panel__reset" onClick={onReset}>
            مسح الكل
          </button>
        ) : null}
      </div>

      <FilterGroup title="القسم" selected={selectedCategories.length} defaultOpen>
        <FilterValues values={categoryValues} />
      </FilterGroup>

      <FilterGroup title="الشركة" selected={selectedMaker ? 1 : 0}>
        <FilterValues values={makerValues} />
      </FilterGroup>

      <FilterGroup title="السعر" selected={priceChanged ? 1 : 0} defaultOpen>
        {priceBounds !== null && priceValue !== null ? (
          <PriceRange
            bounds={priceBounds}
            value={priceValue}
            onChange={(next) => onPriceChange(next)}
          />
        ) : (
          <p className="filter-group__hint">السعر بيتحمّل مع النتائج.</p>
        )}
      </FilterGroup>

      <FilterGroup title="التوفر" selected={(inBranchOnly ? 1 : 0) + (prescriptionOnly ? 1 : 0)} defaultOpen>
        <ul className="filter-values">
          <li>
            <label className={`filter-value${inBranchOnly ? " is-checked" : ""}`}>
              <input
                type="checkbox"
                checked={inBranchOnly}
                disabled={!hasBranch}
                onChange={(event) => onBranchOnlyChange(event.target.checked)}
              />
              <span className="filter-value__box" aria-hidden="true" />
              <span className="filter-value__label">متوفر في فرعي</span>
            </label>
          </li>
          <li>
            <label className={`filter-value${prescriptionOnly ? " is-checked" : ""}`}>
              <input
                type="checkbox"
                checked={prescriptionOnly}
                onChange={(event) => onPrescriptionChange(event.target.checked)}
              />
              <span className="filter-value__box" aria-hidden="true" />
              <span className="filter-value__label">بوصفة طبية فقط</span>
            </label>
          </li>
        </ul>
        {!hasBranch ? (
          <p className="filter-group__hint">اختار فرعك الأول عشان تشوف اللي متوفر عنده.</p>
        ) : null}
      </FilterGroup>

      <div className="filter-panel__footer">
        <button type="button" className="btn btn--block" onClick={onApply}>
          عرض النتائج ({resultCount})
        </button>
      </div>
    </div>
  );
}
