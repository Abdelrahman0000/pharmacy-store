import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cartApi } from "../../lib/endpoints";
import { toApiError } from "../../lib/http";
import { useCatalogue } from "../catalog/useCatalogue";
import { useAuth } from "../auth/AuthProvider";
import { useBranch } from "../branch/BranchProvider";
import { productPhoto } from "../../lib/productPhoto";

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
  pricesUnavailable: boolean;
  isLoading: boolean;
};

export type AddResult =
  | "added"
  | "need-auth"
  | "need-branch"
  | "need-delivery-branch"
  | "unavailable"
  | "branch-conflict";

export function useCart() {
  const { isAuthenticated } = useAuth();
  const { branchId: selectedBranchId, orderableBranchIds } = useBranch();
  const catalogue = useCatalogue();
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
    staleTime: 15_000,
  });

  const serverCart = cartQuery.data ?? null;

  const view = useMemo<CartView>(() => {
    if (!isAuthenticated) {
      return {
        branchId: null,
        branchName: null,
        lines: [],
        count: 0,
        subtotal: 0,
        hasUnpriced: false,
        pricesUnavailable: false,
        isLoading: false,
      };
    }

    const lines: CartLine[] = (serverCart?.items ?? []).map((item) => {
      const entry = catalogue.byId.get(item.productId);
      const offer = entry?.offers.find(
        (value) => value.branchId === serverCart?.branchId,
      );
      return {
        lineId: item.id,
        productId: item.productId,
        name: item.product.name,
        dosageForm: item.product.dosageForm,
        image: productPhoto(item.product) ?? "",
        unitPrice: offer ? offer.price : null,
        quantity: item.quantity,
      };
    });
    const subtotal = lines.reduce(
      (total, line) => total + (line.unitPrice ?? 0) * line.quantity,
      0,
    );

    return {
      branchId: serverCart?.branchId ?? null,
      branchName: serverCart?.branch?.name ?? null,
      lines,
      count: lines.reduce((total, line) => total + line.quantity, 0),
      subtotal,
      hasUnpriced: lines.some((line) => line.unitPrice === null),
      pricesUnavailable: catalogue.isError,
      isLoading: cartQuery.isLoading,
    };
  }, [isAuthenticated, serverCart, cartQuery.isLoading, catalogue]);

  const addMutation = useMutation({
    mutationFn: ({
      branchId,
      productId,
      quantity,
    }: {
      branchId: number;
      productId: number;
      quantity: number;
    }) => cartApi.addItem(branchId, productId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      cartApi.updateItem(itemId, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: number) => cartApi.removeItem(itemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const clearMutation = useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const add = useCallback(
    async (productId: number, quantity = 1): Promise<AddResult> => {
      if (!isAuthenticated) {
        return "need-auth";
      }
      const entry = catalogue.byId.get(productId);
      const branchId = view.branchId ?? selectedBranchId;
      if (!branchId) {
        return "need-branch";
      }
      if (!orderableBranchIds.includes(branchId)) {
        return "need-delivery-branch";
      }
      if (entry && !entry.offers.some((offer) => offer.branchId === branchId)) {
        return "unavailable";
      }
      try {
        await addMutation.mutateAsync({ branchId, productId, quantity });
        return "added";
      } catch (error) {
        const apiError = toApiError(error);
        if (apiError.status === 409) {
          return "branch-conflict";
        }
        if (apiError.status === 404 || apiError.status === 400) {
          return "unavailable";
        }
        throw error;
      }
    },
    [catalogue, view.branchId, selectedBranchId, orderableBranchIds, isAuthenticated, addMutation],
  );

  const setQuantity = useCallback(
    async (line: CartLine, quantity: number) => {
      if (!isAuthenticated || line.lineId === null) {
        return;
      }
      if (quantity <= 0) {
        await removeMutation.mutateAsync(line.lineId);
        return;
      }
      await updateMutation.mutateAsync({ itemId: line.lineId, quantity });
    },
    [isAuthenticated, removeMutation, updateMutation],
  );

  const remove = useCallback(
    async (line: CartLine) => {
      if (!isAuthenticated || line.lineId === null) {
        return;
      }
      await removeMutation.mutateAsync(line.lineId);
    },
    [isAuthenticated, removeMutation],
  );

  const clear = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    await clearMutation.mutateAsync();
  }, [isAuthenticated, clearMutation]);

  return { view, add, setQuantity, remove, clear };
}
