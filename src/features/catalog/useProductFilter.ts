import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../lib/endpoints";
import type { ProductFilterParams } from "../../types/api";

export function useProductFilter(params: ProductFilterParams) {
  return useQuery({
    queryKey: ["product-filter", params],
    queryFn: () => catalogApi.filterProducts(params),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}
