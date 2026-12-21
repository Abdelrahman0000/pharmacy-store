import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Plus } from "lucide-react";
import { useCart } from "../cart/useCart";
import { useAuth } from "../auth/AuthProvider";
import { accountApi, checkoutApi, catalogApi } from "../../lib/endpoints";
import { formatMoney, formatWindow } from "../../lib/format";
import { Price } from "../../components/Price";
import { EmptyState } from "../../components/EmptyState";
import { AddressForm } from "./AddressForm";
import { archiveOrder } from "../orders/orderArchive";
import {
  checkoutFingerprint as checkoutFingerprintOf,
  checkoutKeyFor,
  clearCheckoutKey,
  isIdempotencyConflict,
} from "./idempotency";
import {
  checkoutFailure,
  type CheckoutFailure,
} from "../../lib/checkoutErrors";
import type { DeliveryService } from "../../types/api";

const SERVICE_LABEL: Record<DeliveryService, string> = {
  STANDARD: "توصيل قياسي",
  EXPRESS: "توصيل سريع",
  SUPER_EXPRESS: "توصيل سريع جدًا",
  SCHEDULED: "توصيل مجدول",
};

export function CheckoutPage() {
  const { view } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: accountApi.addresses,
  });
  const addresses = addressesQuery.data ?? [];

  const [addressId, setAddressId] = useState<number | null>(null);
  const [service, setService] = useState<DeliveryService | null>(null);
  const [recipientName, setRecipientName] = useState<string | null>(null);
  const [recipientPhone, setRecipientPhone] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [failure, setFailure] = useState<CheckoutFailure | null>(null);

  const defaultAddressId =
    (addresses.find((address) => address.isPrimary) ?? addresses[0])?.id ??
    null;
  const activeAddressId = addressId ?? defaultAddressId;
  const selectedAddress =
    addresses.find((address) => address.id === activeAddressId) ?? null;
  const recipientNameValue = recipientName ?? user?.name ?? "";
  const recipientPhoneValue = recipientPhone ?? user?.phone ?? "";

  const ratesQuery = useQuery({
    queryKey: [
      "checkout-rates",
      view.branchId,
      selectedAddress?.zoneId ?? null,
    ],
    queryFn: () =>
      catalogApi.zoneRates(
        selectedAddress?.zoneId as number,
        view.branchId ?? undefined,
      ),
    enabled: selectedAddress !== null && view.branchId !== null,
    staleTime: 60_000,
  });

  const services = useMemo(() => {
    const rates = ratesQuery.data ?? [];
    const map = new Map<
      DeliveryService,
      { fee: number; window: string | null }
    >();
    for (const rate of rates) {
      if (rate.service === "SCHEDULED" || rate.service === "SUPER_EXPRESS") {
        continue;
      }
      const fee = Number(rate.fee);
      const current = map.get(rate.service);
      if (!current || fee < current.fee) {
        map.set(rate.service, {
          fee,
          window: formatWindow(rate.minMinutes, rate.maxMinutes),
        });
      }
    }
    return Array.from(map.entries()).map(([key, value]) => ({
      service: key,
      ...value,
    }));
  }, [ratesQuery.data]);

  const activeService =
    service !== null && services.some((item) => item.service === service)
      ? service
      : (services[0]?.service ?? null);
  const selectedService =
    services.find((item) => item.service === activeService) ?? null;
  const fee = selectedService?.fee ?? 0;
  const total = view.subtotal + fee;

  const submittingRef = useRef(false);

  const placeOrder = useMutation({
    mutationFn: async () => {
      setFailure(null);
      if (!selectedAddress || !activeService) {
        throw new Error("أكمل بيانات العنوان والتوصيل أولًا");
      }
      const payload = {
        addressId: selectedAddress.id,
        service: activeService,
        recipientName: recipientNameValue.trim(),
        recipientPhone: recipientPhoneValue.trim(),
        customerNotes: notes.trim() || undefined,
      };
      return checkoutApi.place(
        payload,
        checkoutKeyFor(checkoutFingerprintOf(payload)),
      );
    },
    onSuccess: async (order) => {
      clearCheckoutKey();
      archiveOrder(order);
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      navigate(`/order-confirmation?order=${order.id}`, { replace: true });
    },
    onError: (error) => {
      if (isIdempotencyConflict(error)) {
        clearCheckoutKey();
      }
      setFailure(checkoutFailure(error));
    },
  });

  const submitOrder = () => {
    if (submittingRef.current) {
      return;
    }
    submittingRef.current = true;
    placeOrder.mutate(undefined, {
      onSettled: () => {
        submittingRef.current = false;
      },
    });
  };

  if (view.lines.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="لا يوجد ما يُطلب"
            body="أضف منتجات إلى السلة أولًا."
            action={
              <Link to="/products" className="btn btn--sm">
                اكتشف المنتجات
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/cart">السلة</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">إتمام الطلب</span>
        </nav>

        <header className="page-head">
          <h1>إتمام الطلب</h1>
          <p>
            راجع عنوان التوصيل وخدمته قبل تأكيد الطلب. تُحسب الرسوم النهائية من
            الخادم عند التأكيد.
          </p>
        </header>

        <div className="checkout">
          <div>
            <section className="checkout__section">
              <div className="panel__head">
                <h2>عنوان التوصيل</h2>
                <button
                  type="button"
                  className="link"
                  onClick={() => setShowAddressForm((current) => !current)}
                >
                  <Plus size={14} strokeWidth={1.7} />
                  عنوان جديد
                </button>
              </div>

              {showAddressForm ? (
                <AddressForm
                  onCreated={() => {
                    setShowAddressForm(false);
                    void addressesQuery.refetch();
                  }}
                  onCancel={() => setShowAddressForm(false)}
                />
              ) : null}

              {addressesQuery.isLoading ? (
                <div className="skeleton" style={{ height: "6rem" }} />
              ) : null}

              {!addressesQuery.isLoading &&
              addresses.length === 0 &&
              !showAddressForm ? (
                <p className="notice">
                  لا يوجد عنوان محفوظ. أضف عنوانًا للمتابعة.
                </p>
              ) : null}

              <div className="address-grid">
                {addresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    className={`address-option${address.id === activeAddressId ? " address-option--selected" : ""}`}
                    aria-pressed={address.id === activeAddressId}
                    onClick={() => setAddressId(address.id)}
                  >
                    <span className="address-option__label">
                      {address.label === "HOME"
                        ? "المنزل"
                        : address.label === "WORK"
                          ? "العمل"
                          : "عنوان آخر"}
                      {address.isPrimary ? (
                        <span className="tag tag--mint">أساسي</span>
                      ) : null}
                    </span>
                    <span className="address-option__body">
                      {address.street}، مبنى {address.buildingNumber}
                      {address.floor ? `، دور ${address.floor}` : ""}
                      {address.apartment ? `، شقة ${address.apartment}` : ""}
                    </span>
                    <span className="address-option__zone">
                      {address.zone.governorate} — {address.zone.city} —{" "}
                      {address.zone.name}
                    </span>
                  </button>
                ))}
              </div>

              {addressId === null && defaultAddressId !== null ? (
                <p className="field__hint">
                  تم اختيار العنوان الأساسي تلقائيًا. اضغط على أي عنوان لتغييره.
                </p>
              ) : null}
            </section>

            <section className="checkout__section">
              <h2>خدمة التوصيل</h2>
              {selectedAddress === null ? (
                <p className="small muted">
                  اختر عنوانًا لعرض خدمات التوصيل المتاحة.
                </p>
              ) : null}
              {ratesQuery.isLoading ? (
                <div className="skeleton" style={{ height: "5rem" }} />
              ) : null}
              {!ratesQuery.isLoading &&
              selectedAddress !== null &&
              services.length === 0 ? (
                <p className="notice">
                  الفرع المحدد لا يقدّم خدمة توصيل إلى هذه المنطقة. اختر عنوانًا
                  آخر أو غيّر الفرع.
                </p>
              ) : null}
              <div className="service-grid">
                {services.map((item) => (
                  <button
                    key={item.service}
                    type="button"
                    className={`service-option${item.service === activeService ? " service-option--selected" : ""}`}
                    aria-pressed={item.service === activeService}
                    onClick={() => setService(item.service)}
                  >
                    <span className="service-option__title">
                      {SERVICE_LABEL[item.service]}
                    </span>
                    <span className="service-option__meta">
                      {formatMoney(item.fee)} ج.م
                    </span>
                    {item.window ? (
                      <span className="service-option__meta">
                        {item.window}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </section>

            <section className="checkout__section">
              <h2>بيانات المستلم</h2>
              <div className="form-grid">
                <label className="field">
                  <span className="field__label">اسم المستلم</span>
                  <input
                    className="input"
                    value={recipientNameValue}
                    aria-invalid={
                      failure?.fields.recipientName ? true : undefined
                    }
                    onChange={(event) => setRecipientName(event.target.value)}
                  />
                  {failure?.fields.recipientName ? (
                    <span className="field__error">
                      {failure.fields.recipientName}
                    </span>
                  ) : null}
                </label>
                <label className="field">
                  <span className="field__label">رقم الهاتف</span>
                  <input
                    className="input"
                    dir="ltr"
                    value={recipientPhoneValue}
                    aria-invalid={
                      failure?.fields.recipientPhone ? true : undefined
                    }
                    onChange={(event) => setRecipientPhone(event.target.value)}
                  />
                  {failure?.fields.recipientPhone ? (
                    <span className="field__error">
                      {failure.fields.recipientPhone}
                    </span>
                  ) : null}
                </label>
                <label className="field" style={{ gridColumn: "1 / -1" }}>
                  <span className="field__label">
                    ملاحظات للصيدلي (اختياري)
                  </span>
                  <textarea
                    className="textarea"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                  />
                </label>
              </div>
            </section>
          </div>

          <aside className="summary">
            <h2>ملخص الطلب</h2>
            <div className="summary__row">
              <span>المنتجات ({view.count})</span>
              <Price value={view.subtotal} size="sm" />
            </div>
            <div className="summary__row">
              <span>التوصيل</span>
              <span>
                {selectedService
                  ? `${formatMoney(selectedService.fee)} ج.م`
                  : "يُحدَّد بعد اختيار الخدمة"}
              </span>
            </div>
            <div className="summary__row summary__row--total">
              <span>الإجمالي التقديري</span>
              <Price value={total} size="md" />
            </div>
            <p className="summary__note">
              الدفع نقدًا عند الاستلام. تؤكَّد الأسعار والرسوم من الخادم، وقد تتغير
              إن تغيّر توافر المنتجات.
            </p>
            {failure?.form ? (
              <p className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
                <span>{failure.form}</span>
              </p>
            ) : null}
            <button
              type="button"
              className="btn btn--block"
              disabled={
                placeOrder.isPending ||
                selectedAddress === null ||
                activeService === null ||
                view.hasUnpriced ||
                view.pricesUnavailable
              }
              onClick={submitOrder}
            >
              {placeOrder.isPending ? "جارٍ تأكيد الطلب…" : "تأكيد الطلب"}
              <ArrowLeft size={16} strokeWidth={1.7} />
            </button>
            {view.pricesUnavailable ? (
              <p className="field__error">
                تعذر تحميل أسعار المنتجات، فمينفعش نأكد الطلب دلوقتي. حدّث الصفحة
                وحاول تاني.
              </p>
            ) : null}
            {!view.pricesUnavailable && view.hasUnpriced ? (
              <p className="field__error">
                بعض المنتجات بلا سعر في الفرع المحدد، لا يمكن إتمام الطلب بها.
              </p>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
