import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '../../lib/endpoints';
import { useCatalogue } from '../catalog/useCatalogue';
import { useAuth } from '../auth/AuthProvider';
import { useBranch } from '../branch/BranchProvider';
import { productImage } from '../../lib/dosage';
import {
  addGuestItem,
  clearGuestCart,
  getGuestCart,
  removeGuestItem,
  setGuestQuantity,
  subscribeGuestCart,
} from './guestCart';

export type CartLine = {
  lineId: number | null;
  productId: number;
  name: string;
  dosageForm: string;
  image: string;
  unitPrice: number | null;
  quantity: number;
};

export type CartView = {
  branchId: number | null;
  branchName: string | null;
  lines: CartLine[];
  count: number;
  subtotal: number;
  hasUnpriced: boolean;
  isLoading: boolean;
};

export type AddResult = 'added' | 'need-branch' | 'unavailable';

export function useCart() {
  const { isAuthenticated } = useAuth();
  const { branchId: selectedBranchId } = useBranch();
  const catalogue = useCatalogue();
  const queryClient = useQueryClient();
  const guestCart = useSyncExternalStore(subscribeGuestCart, getGuestCart, getGuestCart);

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
    staleTime: 15_000,
  });

  const serverCart = cartQuery.data ?? null;

  const view = useMemo<CartView>(() => {
    if (isAuthenticated) {
      const lines: CartLine[] = (serverCart?.items ?? []).map((item) => {
        const entry = catalogue.byId.get(item.productId);
        const offer = entry?.offers.find((value) => value.branchId === serverCart?.branchId);
        return {
          lineId: item.id,
          productId: item.productId,
          name: item.product.name,
          dosageForm: item.product.dosageForm,
          image: productImage(item.product.imageUrl, item.product.dosageForm),
          unitPrice: offer ? offer.price : null,
          quantity: item.quantity,
        };
      });
      const subtotal = lines.reduce((total, line) => total + (line.unitPrice ?? 0) * line.quantity, 0);
      return {
        branchId: serverCart?.branchId ?? null,
        branchName: serverCart?.branch.name ?? null,
        lines,
        count: lines.reduce((total, line) => total + line.quantity, 0),
        subtotal,
        hasUnpriced: lines.some((line) => line.unitPrice === null),
        isLoading: cartQuery.isLoading,
      };
    }

    const lines: CartLine[] = guestCart.items.flatMap((item) => {
      const entry = catalogue.byId.get(item.productId);
      if (!entry) {
        return [];
      }
      const offer = entry.offers.find((value) => value.branchId === guestCart.branchId);
      return [
        {
          lineId: null,
          productId: item.productId,
          name: entry.product.name,
          dosageForm: entry.product.dosageForm,
          image: productImage(entry.product.imageUrl, entry.product.dosageForm),
          unitPrice: offer ? offer.price : null,
          quantity: item.quantity,
        },
      ];
    });
    const subtotal = lines.reduce((total, line) => total + (line.unitPrice ?? 0) * line.quantity, 0);
    return {
      branchId: guestCart.branchId,
      branchName: null,
      lines,
      count: lines.reduce((total, line) => total + line.quantity, 0),
      subtotal,
      hasUnpriced: lines.some((line) => line.unitPrice === null),
      isLoading: false,
    };
  }, [isAuthenticated, serverCart, cartQuery.isLoading, guestCart, catalogue]);

  const addMutation = useMutation({
    mutationFn: ({ branchId, productId, quantity }: { branchId: number; productId: number; quantity: number }) =>
      cartApi.addItem(branchId, productId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) => cartApi.updateItem(itemId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: number) => cartApi.removeItem(itemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });

  const add = useCallback(
    async (productId: number, quantity = 1): Promise<AddResult> => {
      const entry = catalogue.byId.get(productId);
      const branchId = view.branchId ?? selectedBranchId;
      if (!branchId) {
        return 'need-branch';
      }
      if (entry && !entry.offers.some((offer) => offer.branchId === branchId)) {
        return 'unavailable';
      }
      if (isAuthenticated) {
        await addMutation.mutateAsync({ branchId, productId, quantity });
        return 'added';
      }
      addGuestItem(branchId, productId, quantity);
      return 'added';
    },
    [catalogue, view.branchId, selectedBranchId, isAuthenticated, addMutation],
  );

  const setQuantity = useCallback(
    async (line: CartLine, quantity: number) => {
      if (isAuthenticated) {
        if (line.lineId === null) {
          return;
        }
        if (quantity <= 0) {
          await removeMutation.mutateAsync(line.lineId);
          return;
        }
        await updateMutation.mutateAsync({ itemId: line.lineId, quantity });
        return;
      }
      setGuestQuantity(line.productId, quantity);
    },
    [isAuthenticated, removeMutation, updateMutation],
  );

  const remove = useCallback(
    async (line: CartLine) => {
      if (isAuthenticated) {
        if (line.lineId === null) {
          return;
        }
        await removeMutation.mutateAsync(line.lineId);
        return;
      }
      removeGuestItem(line.productId);
    },
    [isAuthenticated, removeMutation],
  );

  const clear = useCallback(async () => {
    if (isAuthenticated) {
      await clearMutation.mutateAsync();
      return;
    }
    clearGuestCart();
  }, [isAuthenticated, clearMutation]);

  return { view, add, setQuantity, remove, clear };
}
