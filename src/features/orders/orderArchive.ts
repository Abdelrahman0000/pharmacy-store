import type { Order } from "../../types/api";

const KEY = "pharmora.orders";

type ArchivedOrder = Order & { archivedAt: string };

function read(): ArchivedOrder[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as ArchivedOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function archiveOrder(order: Order): void {
  const current = read().filter((item) => item.id !== order.id);
  const next: ArchivedOrder[] = [
    { ...order, archivedAt: new Date().toISOString() },
    ...current,
  ].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function archivedOrders(): ArchivedOrder[] {
  return read();
}

export function archivedOrder(id: number): ArchivedOrder | null {
  return read().find((order) => order.id === id) ?? null;
}
