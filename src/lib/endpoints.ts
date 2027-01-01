import { api } from "./http";
import type {
  AddressLabel,
  Branch,
  Category,
  ProductFilterParams,
  ProductFilterResponse,
  BranchProduct,
  BranchZoneRate,
  Cart,
  CheckoutPayload,
  CreateAddressPayload,
  DeliveryZone,
  CustomerOrderDetail,
  CustomerOrderPage,
  LoginResponse,
  NotificationFeed,
  Order,
  Product,
  Profile,
  UserAddress,
} from "../types/api";

export const catalogApi = {
  products: () => api.get<Product[]>("/products").then((r) => r.data),
  product: (id: number) =>
    api.get<Product>(`/products/${id}`).then((r) => r.data),
  branchProducts: () =>
    api.get<BranchProduct[]>("/branch-products").then((r) => r.data),
  categories: () =>
    api.get<Category[]>("/categories").then((r) => r.data),
  category: (key: string) =>
    api.get<Category>(`/categories/${key}`).then((r) => r.data),
  filterProducts: (params: ProductFilterParams) =>
    api
      .get<ProductFilterResponse>("/products/filter", { params })
      .then((r) => r.data),
  branches: () => api.get<Branch[]>("/branches").then((r) => r.data),
  zones: () =>
    api
      .get<DeliveryZone[]>("/delivery/zones", { params: { isActive: "true" } })
      .then((r) => r.data),
  zoneRates: (zoneId: number, branchId?: number) =>
    api
      .get<BranchZoneRate[]>("/delivery/branch-zone-rates", {
        params: branchId
          ? { zoneId, branchId, isActive: "true" }
          : { zoneId, isActive: "true" },
      })
      .then((r) => r.data),
};

export const authApi = {
  login: (email: string, password: string) =>
    api
      .post<LoginResponse>("/auth/login", { email, password })
      .then((r) => r.data),
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => api.post<Profile>("/auth/register", payload).then((r) => r.data),
  verifyEmail: (token: string) =>
    api
      .post<{ message: string }>("/auth/verify-email", { token })
      .then((r) => r.data),
  forgotPassword: (email: string) =>
    api
      .post<{ message: string }>("/auth/forgot-password", { email })
      .then((r) => r.data),
  resetPassword: (token: string, password: string) =>
    api
      .post<{ message: string }>("/auth/reset-password", { token, password })
      .then((r) => r.data),
};

export const accountApi = {
  me: () => api.get<Profile>("/users/me").then((r) => r.data),
  addresses: () =>
    api.get<UserAddress[]>("/delivery/addresses").then((r) => r.data),
  createAddress: (payload: CreateAddressPayload) =>
    api.post<UserAddress>("/delivery/addresses", payload).then((r) => r.data),
  updateAddress: (id: number, payload: Partial<CreateAddressPayload>) =>
    api
      .patch<UserAddress>(`/delivery/addresses/${id}`, payload)
      .then((r) => r.data),
  deleteAddress: (id: number) =>
    api
      .delete<{ message: string }>(`/delivery/addresses/${id}`)
      .then((r) => r.data),
};

export const cartApi = {
  get: () =>
    api
      .get<Cart | null>("/cart")
      .then((r) => (r.data && typeof r.data === "object" ? r.data : null)),
  addItem: (branchId: number, productId: number, quantity: number) =>
    api
      .post("/cart/items", { branchId, productId, quantity })
      .then((r) => r.data),
  updateItem: (itemId: number, quantity: number) =>
    api.patch(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),
  removeItem: (itemId: number) =>
    api.delete(`/cart/items/${itemId}`).then((r) => r.data),
  clear: () => api.delete("/cart").then((r) => r.data),
};

export const customerOrdersApi = {
  list: (page = 1, limit = 20) =>
    api
      .get<CustomerOrderPage>("/orders/mine", { params: { page, limit } })
      .then((r) => r.data),
  get: (id: number) =>
    api.get<CustomerOrderDetail>(`/orders/mine/${id}`).then((r) => r.data),
  cancel: (id: number) =>
    api.patch(`/orders/mine/${id}/cancel`).then((r) => r.data),
};

export const notificationsApi = {
  list: (page = 1, limit = 20, unreadOnly = false) =>
    api
      .get<NotificationFeed>("/notifications", {
        params: { page, limit, ...(unreadOnly ? { unreadOnly: true } : {}) },
      })
      .then((r) => r.data),
  unreadCount: () =>
    api
      .get<{ count: number }>("/notifications/unread-count")
      .then((r) => r.data),
  markRead: (id: number) =>
    api
      .patch<{ id: number; isRead: boolean }>(`/notifications/${id}/read`)
      .then((r) => r.data),
  markAllRead: () =>
    api
      .patch<{ updated: number }>("/notifications/read-all")
      .then((r) => r.data),
};

export const checkoutApi = {
  place: (payload: CheckoutPayload, idempotencyKey: string) =>
    api
      .post<Order>("/checkout", payload, {
        headers: { "Idempotency-Key": idempotencyKey },
      })
      .then((r) => r.data),
};

export type AddressFormValues = CreateAddressPayload & { label: AddressLabel };
