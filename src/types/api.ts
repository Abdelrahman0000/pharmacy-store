export type ProductCategory = {
  id: number;
  key: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string | null;
  sortOrder: number;
};

export type Category = ProductCategory & {
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  productCount?: number;
};

export type Product = {
  id: number;
  name: string;
  activeIngredient: string;
  barcode: string | null;
  dosageForm: string;
  manufacturer: string;
  strength: string;
  imageUrl: string | null;
  requiresPrescription: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  categories: ProductCategory[];
};

export type ProductOffer = {
  branchProductId: number;
  branchId: number;
  branchName: string;
  price: string;
};

export type FilteredProduct = Product & {
  offers: ProductOffer[];
  minPrice: string | null;
  maxPrice: string | null;
  effectivePrice: string | null;
};

export type ProductFilterSort = "newest" | "price-asc" | "price-desc" | "name";

export type ProductFilterParams = {
  q?: string;
  category?: string;
  manufacturer?: string;
  prescription?: "true" | "false";
  availability?: "inBranch" | "anywhere";
  branchId?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductFilterSort;
  page?: number;
  limit?: number;
};

export type ProductFilterFacetCategory = {
  key: string;
  nameAr: string;
  nameEn: string;
  count: number;
};

export type ProductFilterResponse = {
  data: FilteredProduct[];
  meta: { page: number; limit: number; total: number; totalPages: number };
  facets: {
    categories: ProductFilterFacetCategory[];
    manufacturers: { name: string; count: number }[];
    price: { min: number | null; max: number | null };
  };
};

export type Branch = {
  id: number;
  name: string;
  address: string;
  latitude: string | null;
  longitude: string | null;
  deliveryEnabled: boolean;
  scheduledCapacityPerWindow: number;
  isActive: boolean;
  createdAt: string;
};

export type BranchProduct = {
  id: number;
  branchId: number;
  productId: number;
  sellingPrice: string;
  isAvailable: boolean;
  branch: Branch;
  product: Product;
};

export type DeliveryService =
  "STANDARD" | "EXPRESS" | "SUPER_EXPRESS" | "SCHEDULED";

export type DeliveryZone = {
  id: number;
  governorate: string;
  city: string;
  name: string;
  isActive: boolean;
};

export type BranchZoneRate = {
  id: number;
  branchId: number;
  zoneId: number;
  service: DeliveryService;
  fee: string;
  minMinutes: number | null;
  maxMinutes: number | null;
  isActive: boolean;
  branch: Branch;
  zone: DeliveryZone;
};

export type AddressLabel = "HOME" | "WORK" | "OTHER";

export type UserAddress = {
  id: number;
  userId: number;
  zoneId: number;
  label: AddressLabel;
  street: string;
  buildingNumber: string;
  floor: string | null;
  apartment: string | null;
  landmark: string | null;
  latitude: string;
  longitude: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  zone: DeliveryZone;
};

export type CartItem = {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product: Product;
};

export type Cart = {
  id: number;
  userId: number;
  branchId: number;
  branch: { id: number; name: string };
  items: CartItem[];
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
};

export type LoginResponse = {
  user: AuthUser;
  accessToken: string;
};

export type Profile = {
  id: number;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  isPhoneVerified: boolean;
};

export type OrderStatus =
  | "PENDING"
  | "PREPARING"
  | "READY_FOR_DELIVERY"
  | "OUT_FOR_DELIVERY"
  | "CANCELLATION_REQUESTED"
  | "RETURNING"
  | "DELIVERED"
  | "CANCELLED";

export type OrderItem = {
  id: number;
  productId: number;
  productNameSnapshot: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
};

export type OrderEvent = {
  id: number;
  type: string;
  fromValue: string | null;
  toValue: string | null;
  reason: string | null;
  createdAt: string;
};

export type Order = {
  id: number;
  orderNumber: string;
  userId: number;
  branchId: number;
  status: OrderStatus;
  service: DeliveryService;
  paymentMethod: "CASH_ON_DELIVERY";
  paymentStatus: "PENDING" | "COLLECTED";
  subtotal: string;
  deliveryFee: string;
  discountAmount: string;
  totalAmount: string;
  estimatedMinMinutes: number | null;
  estimatedMaxMinutes: number | null;
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  prepareFromAt: string;
  prepareByAt: string;
  recipientName: string;
  recipientPhone: string;
  customerNotes: string | null;
  addressSnapshot: AddressSnapshot;
  placedAt: string;
  items: OrderItem[];
  events: OrderEvent[];
};

export type AddressSnapshot = {
  zone: { governorate: string; city: string; name: string };
  label: AddressLabel;
  street: string;
  buildingNumber: string;
  floor: string | null;
  apartment: string | null;
  landmark: string | null;
  latitude: string;
  longitude: string;
};

export type CheckoutPayload = {
  addressId: number;
  service: DeliveryService;
  recipientName: string;
  recipientPhone: string;
  customerNotes?: string;
};

export type CreateAddressPayload = {
  label?: AddressLabel;
  zoneId: number;
  street: string;
  buildingNumber: string;
  floor?: string;
  apartment?: string;
  landmark?: string;
  latitude: number;
  longitude: number;
  isPrimary?: boolean;
};

export type AppNotification = {
  id: number;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  orderId: number | null;
  createdAt: string;
};

export type NotificationFeed = {
  data: AppNotification[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    unreadCount: number;
  };
};

export type CustomerOrderSummary = {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  service: DeliveryService;
  paymentStatus: "PENDING" | "COLLECTED";
  subtotal: string;
  deliveryFee: string;
  totalAmount: string;
  recipientName: string;
  recipientPhone: string;
  addressSnapshot: AddressSnapshot;
  estimatedMinMinutes: number | null;
  estimatedMaxMinutes: number | null;
  customerNotes: string | null;
  placedAt: string;
  prepareByAt: string;
  branch: { id: number; name: string };
  _count: { items: number };
};

export type CustomerOrderPage = {
  data: CustomerOrderSummary[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export type CustomerOrderDetail = CustomerOrderSummary & {
  userId: number;
  discountAmount: string;
  paymentMethod: "CASH_ON_DELIVERY";
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  prepareFromAt: string;
  items: OrderItem[];
  events: {
    id: number;
    type: string;
    createdAt: string;
    reason: string | null;
  }[];
  delivery: {
    id: number;
    status: string;
    pickedUpAt: string | null;
    completedAt: string | null;
    confirmedAt: string | null;
    cashCollectedAmount: string | null;
    cashCollectedAt: string | null;
    failureReason: string | null;
    failedAt: string | null;
    returnedAt: string | null;
  } | null;
};
