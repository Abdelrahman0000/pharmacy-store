import type { OrderStatus } from '../../types/api';

const LABELS: Record<OrderStatus, string> = {
  PENDING: 'قيد الانتظار',
  PREPARING: 'قيد التجهيز',
  READY_FOR_DELIVERY: 'جاهز للتوصيل',
  OUT_FOR_DELIVERY: 'في الطريق',
  CANCELLATION_REQUESTED: 'طلب إلغاء',
  RETURNING: 'راجع إلى الفرع',
  DELIVERED: 'تم التسليم',
  CANCELLED: 'ملغى',
};

export function statusLabel(status: OrderStatus | string): string {
  return LABELS[status as OrderStatus] ?? status;
}

export const STATUS_FLOW: OrderStatus[] = [
  'PENDING',
  'PREPARING',
  'READY_FOR_DELIVERY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];
