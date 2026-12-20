import { useCallback, useMemo, useState } from 'react';
import type { CatalogueEntry, SortKey } from './catalogTypes';
import { priceForBranch } from './useCatalogue';

type FilterState = {
  forms: string[];
  makers: string[];
  prescriptionOnly: boolean;
  branchOnly: boolean;
  sort: SortKey;
};

const INITIAL: FilterState = {
  forms: [],
  makers: [],
  prescriptionOnly: false,
  branchOnly: false,
  sort: 'newest',
};

export function useCatalogFilters(entries: CatalogueEntry[], branchId: number | null, initialForm?: string) {
  const [state, setState] = useState<FilterState>(() => ({ ...INITIAL, forms: initialForm ? [initialForm] : [] }));

  const toggle = useCallback((key: 'forms' | 'makers', value: string) => {
    setState((current) => {
      const list = current[key];
      return {
        ...current,
        [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value],
      };
    });
  }, []);

  const setPrescriptionOnly = useCallback((value: boolean) => {
    setState((current) => ({ ...current, prescriptionOnly: value }));
  }, []);

  const setBranchOnly = useCallback((value: boolean) => {
    setState((current) => ({ ...current, branchOnly: value }));
  }, []);

  const setSort = useCallback((value: SortKey) => {
    setState((current) => ({ ...current, sort: value }));
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  const results = useMemo(() => {
    const filtered = entries.filter((entry) => {
      if (state.forms.length > 0 && !state.forms.includes(entry.formKey)) {
        return false;
      }
      if (state.makers.length > 0 && !state.makers.includes(entry.product.manufacturer)) {
        return false;
      }
      if (state.prescriptionOnly && !entry.product.requiresPrescription) {
        return false;
      }
      if (state.branchOnly && priceForBranch(entry, branchId) === null) {
        return false;
      }
      return true;
    });

    const priceOf = (entry: CatalogueEntry) => priceForBranch(entry, branchId) ?? entry.minPrice ?? Number.POSITIVE_INFINITY;

    return [...filtered].sort((a, b) => {
      switch (state.sort) {
        case 'price-asc':
          return priceOf(a) - priceOf(b);
        case 'price-desc':
          return priceOf(b) - priceOf(a);
        case 'name':
          return a.product.name.localeCompare(b.product.name, 'ar');
        default:
          return new Date(b.product.createdAt).getTime() - new Date(a.product.createdAt).getTime();
      }
    });
  }, [entries, state, branchId]);

  return { state, results, toggle, setPrescriptionOnly, setBranchOnly, setSort, reset };
}
