import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../lib/endpoints";
import { categoryArt } from "../../lib/categories";
import { resolveForm } from "../../lib/dosage";
import { toNumber } from "../../lib/format";
import type { BranchProduct, Category, Product } from "../../types/api";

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
  categoryKeys: string[];
  categoryLabel: string;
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

export function priceForBranch(
  entry: CatalogueEntry,
  branchId: number | null,
): number | null {
  if (branchId === null) {
    return null;
  }

  return entry.offers.find((offer) => offer.branchId === branchId)?.price ?? null;
}

export function buildEntry(product: Product, offers: Offer[]): CatalogueEntry {
  const form = resolveForm(product.dosageForm);
  const prices = offers.map((offer) => offer.price);
  const categories = product.categories ?? [];

  return {
    product,
    offers,
    minPrice: prices.length > 0 ? Math.min(...prices) : null,
    maxPrice: prices.length > 0 ? Math.max(...prices) : null,
    formKey: form.key,
    formLabel: form.label,
    categoryKeys: categories.map((category) => category.key),
    categoryLabel: categories[0]?.nameAr ?? form.label,
  };
}

export function toCategorySummary(category: Category): CategorySummary {
  return {
    key: category.key,
    label: category.nameAr,
    image: categoryArt(category.key, category.imageUrl),
    count: category.productCount ?? 0,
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

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: catalogApi.categories,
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

    const categories = (categoriesQuery.data ?? [])
      .map(toCategorySummary)
      .filter((category) => category.count > 0);

    const manufacturers = Array.from(
      new Set(products.map((product) => product.manufacturer)),
    ).sort((a, b) => a.localeCompare(b, "ar"));

    return {
      entries,
      byId,
      categories,
      manufacturers,
      isLoading:
        productsQuery.isLoading ||
        branchProductsQuery.isLoading ||
        categoriesQuery.isLoading,
      isError:
        productsQuery.isError ||
        branchProductsQuery.isError ||
        categoriesQuery.isError,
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
    categoriesQuery.data,
    categoriesQuery.isLoading,
    categoriesQuery.isError,
  ]);

  const refetchProducts = productsQuery.refetch;
  const refetchBranchProducts = branchProductsQuery.refetch;
  const refetchCategories = categoriesQuery.refetch;

  const refetch = useCallback(() => {
    void refetchProducts();
    void refetchBranchProducts();
    void refetchCategories();
  }, [refetchProducts, refetchBranchProducts, refetchCategories]);

  return { ...catalogue, refetch };
}
