import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../lib/endpoints";
import { resolveForm } from "../../lib/dosage";
import { toNumber } from "../../lib/format";
import type { BranchProduct, Product } from "../../types/api";

export type Offer = {
  branchProductId: number;
  branchId: number;
  branchName: string;
  price: number;
};

export type CatalogueEntry = {
  product: Product;
  offers: Offer[];
  minPrice: number | null;
  maxPrice: number | null;
  formKey: string;
  formLabel: string;
};

export type CategorySummary = {
  key: string;
  label: string;
  image: string;
  count: number;
};

export type Catalogue = {
  entries: CatalogueEntry[];
  byId: Map<number, CatalogueEntry>;
  categories: CategorySummary[];
  manufacturers: string[];
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
};

function buildEntry(product: Product, offers: Offer[]): CatalogueEntry {
  const form = resolveForm(product.dosageForm);
  const prices = offers.map((offer) => offer.price);
  return {
    product,
    offers,
    minPrice: prices.length > 0 ? Math.min(...prices) : null,
    maxPrice: prices.length > 0 ? Math.max(...prices) : null,
    formKey: form.key,
    formLabel: form.label,
  };
}

export function useCatalogue(): Catalogue & { refetch: () => void } {
  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: catalogApi.products,
    staleTime: 60_000,
  });

  const branchProductsQuery = useQuery({
    queryKey: ["branch-products"],
    queryFn: catalogApi.branchProducts,
    staleTime: 60_000,
  });

  const catalogue = useMemo<Catalogue>(() => {
    const products = productsQuery.data ?? [];
    const branchProducts: BranchProduct[] = branchProductsQuery.data ?? [];

    const offersByProduct = new Map<number, Offer[]>();
    for (const row of branchProducts) {
      const list = offersByProduct.get(row.productId) ?? [];
      list.push({
        branchProductId: row.id,
        branchId: row.branchId,
        branchName: row.branch.name,
        price: toNumber(row.sellingPrice),
      });
      offersByProduct.set(row.productId, list);
    }

    const entries = products.map((product) =>
      buildEntry(product, offersByProduct.get(product.id) ?? []),
    );
    const byId = new Map(entries.map((entry) => [entry.product.id, entry]));

    const categoryMap = new Map<string, CategorySummary>();
    for (const entry of entries) {
      const current = categoryMap.get(entry.formKey);
      if (current) {
        current.count += 1;
      } else {
        categoryMap.set(entry.formKey, {
          key: entry.formKey,
          label: entry.formLabel,
          image: resolveForm(entry.product.dosageForm).image,
          count: 1,
        });
      }
    }

    const manufacturers = Array.from(
      new Set(products.map((product) => product.manufacturer)),
    ).sort((a, b) => a.localeCompare(b, "ar"));

    return {
      entries,
      byId,
      categories: Array.from(categoryMap.values()).sort(
        (a, b) => b.count - a.count,
      ),
      manufacturers,
      isLoading: productsQuery.isLoading || branchProductsQuery.isLoading,
      isError: productsQuery.isError || branchProductsQuery.isError,
      isEmpty:
        !productsQuery.isLoading &&
        !productsQuery.isError &&
        entries.length === 0,
    };
  }, [
    productsQuery.data,
    productsQuery.isLoading,
    productsQuery.isError,
    branchProductsQuery.data,
    branchProductsQuery.isLoading,
    branchProductsQuery.isError,
  ]);

  const refetchProducts = productsQuery.refetch;
  const refetchBranchProducts = branchProductsQuery.refetch;

  const refetch = useCallback(() => {
    void refetchProducts();
    void refetchBranchProducts();
  }, [refetchProducts, refetchBranchProducts]);

  return { ...catalogue, refetch };
}

export function priceForBranch(
  entry: CatalogueEntry,
  branchId: number | null,
): number | null {
  if (branchId === null) {
    return null;
  }
  const offer = entry.offers.find((item) => item.branchId === branchId);
  return offer ? offer.price : null;
}

export function availableAt(
  entry: CatalogueEntry,
  branchId: number | null,
): boolean {
  return priceForBranch(entry, branchId) !== null;
}
