import { useQuery } from "@tanstack/react-query";
import { customerOrdersApi } from "../../lib/endpoints";
import { useAuth } from "../auth/AuthProvider";
import { archivedOrder, archivedOrders } from "./orderArchive";
import type { CustomerOrderDetail, Order } from "../../types/api";

export type MyOrderCard = {
  id: number;
  orderNumber: string;
  status: Order["status"];
  totalAmount: string;
  placedAt: string;
  itemsCount: number;
  zoneLabel: string | null;
};

export type MyOrderSource = "server" | "local";

function zoneLabelOf(
  snapshot: Order["addressSnapshot"] | undefined,
): string | null {
  if (!snapshot || typeof snapshot !== "object") {
    return null;
  }
  const zone = snapshot.zone;
  return zone && typeof zone.city === "string" ? zone.city : null;
}

function toOrder(detail: CustomerOrderDetail): Order {
  return {
    ...detail,
    events: [],
    branchId: detail.branch.id,
    discountAmount: detail.discountAmount ?? "0",
    paymentMethod: "CASH_ON_DELIVERY",
    scheduledStartAt: detail.scheduledStartAt ?? null,
    scheduledEndAt: detail.scheduledEndAt ?? null,
  };
}

export function useMyOrders() {
  const { isAuthenticated } = useAuth();
  const query = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => customerOrdersApi.list(1, 50),
    enabled: isAuthenticated,
    retry: false,
    staleTime: 30_000,
  });

  const localOrders: MyOrderCard[] = archivedOrders().map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount,
    placedAt: order.placedAt,
    itemsCount: order.items.length,
    zoneLabel: zoneLabelOf(order.addressSnapshot),
  }));

  const serverOrders: MyOrderCard[] = (query.data?.data ?? []).map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: order.totalAmount,
    placedAt: order.placedAt,
    itemsCount: order._count.items,
    zoneLabel: zoneLabelOf(order.addressSnapshot),
  }));

  const fromServer = query.isSuccess;
  const merged = fromServer
    ? [
        ...serverOrders,
        ...localOrders.filter(
          (local) => !serverOrders.some((server) => server.id === local.id),
        ),
      ]
    : localOrders;

  return {
    orders: merged,
    source: (fromServer ? "server" : "local") as MyOrderSource,
    isLoading: query.isLoading,
    isError: query.isError && localOrders.length === 0,
    refetch: query.refetch,
  };
}

export function useMyOrder(id: number) {
  const { isAuthenticated } = useAuth();
  const query = useQuery({
    queryKey: ["my-orders", id],
    queryFn: () => customerOrdersApi.get(id),
    enabled: isAuthenticated && Number.isFinite(id),
    retry: false,
    staleTime: 30_000,
  });

  if (query.isSuccess && query.data) {
    return {
      order: toOrder(query.data),
      source: "server" as MyOrderSource,
      isLoading: false,
    };
  }

  return {
    order: archivedOrder(id),
    source: "local" as MyOrderSource,
    isLoading: query.isLoading,
  };
}
