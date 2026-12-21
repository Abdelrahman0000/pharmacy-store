import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../../lib/endpoints';
import type { Branch } from '../../types/api';

const STORAGE_KEY = 'pharmora.branch';
const NO_BRANCHES: Branch[] = [];

type BranchContextValue = {
  branches: Branch[];
  orderableBranches: Branch[];
  orderableBranchIds: number[];
  branchId: number | null;
  branch: Branch | null;
  isLoading: boolean;
  selectBranch: (id: number | null) => void;
};

const BranchContext = createContext<BranchContextValue | null>(null);

export function BranchProvider({ children }: { children: ReactNode }) {
  const branchesQuery = useQuery({
    queryKey: ['branches'],
    queryFn: catalogApi.branches,
    staleTime: 5 * 60_000,
  });

  const [branchId, setBranchId] = useState<number | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? Number(raw) : null;
  });

  const branches = branchesQuery.data ?? NO_BRANCHES;
  const validBranchId = branches.some((branch) => branch.id === branchId) ? branchId : null;

  const selectBranch = useCallback((id: number | null) => {
    setBranchId(id);
    if (id === null) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    localStorage.setItem(STORAGE_KEY, String(id));
  }, []);

  const value = useMemo<BranchContextValue>(() => {
    const branch = branches.find((item) => item.id === validBranchId) ?? null;
    const orderableBranches = branches.filter(
      (item) => item.deliveryEnabled && item.isActive !== false,
    );
    return {
      branches,
      orderableBranches,
      orderableBranchIds: orderableBranches.map((item) => item.id),
      branchId: validBranchId,
      branch,
      isLoading: branchesQuery.isLoading,
      selectBranch,
    };
  }, [branches, validBranchId, branchesQuery.isLoading, selectBranch]);

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}

export function useBranch(): BranchContextValue {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error('useBranch must be used inside BranchProvider');
  }
  return context;
}
