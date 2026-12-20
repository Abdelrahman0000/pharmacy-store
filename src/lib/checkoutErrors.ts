export type CheckoutField =
  "addressId" | "service" | "recipientName" | "recipientPhone";

export type CheckoutFailure = {
  form: string | null;
  fields: Partial<Record<CheckoutField, string>>;
};

const RULES: Array<[RegExp, string]> = [
  [
    /branch is currently closed/i,
    "الفرع مغلق حاليًا. جرّب تأكيد الطلب في مواعيد عمل الفرع.",
  ],
  [
    /not enough time remaining before branch closing/i,
    "الوقت المتبقي قبل إغلاق الفرع مش كافي لتوصيل الطلب. جرّب فرع تاني أو استنى لبكرة.",
  ],
  [
    /branch closing time is unavailable/i,
    "مواعيد عمل الفرع مش متاحة دلوقتي. حاول تاني بعد شوية.",
  ],
  [
    /no delivery driver is currently available/i,
    "مفيش مندوب متاح للتوصيل السريع دلوقتي. جرّب التوصيل القياسي.",
  ],
  [
    /does not provide the selected delivery service/i,
    "الفرع مش بيوفّر خدمة التوصيل دي للعنوان المختار. اختار خدمة أو عنوان تاني.",
  ],
  [
    /not available for delivery/i,
    "الفرع المختار مش متاح للتوصيل. اختار فرع تاني.",
  ],
  [
    /no longer available for online ordering|product is no longer available/i,
    "بعض المنتجات في السلة مش متاحة للطلب أونلاين دلوقتي. راجع السلة.",
  ],
  [
    /stock changed during checkout/i,
    "الكمية المتاحة اتغيرت أثناء تأكيد الطلب. راجع السلة وحاول تاني.",
  ],
  [
    /delivery time is not configured/i,
    "وقت التوصيل مش متاح للخدمة دي. اختار خدمة تانية.",
  ],
  [
    /active delivery address not found/i,
    "العنوان المختار مش موجود. اختار عنوان تاني أو أضف عنوان جديد.",
  ],
  [/your cart is empty/i, "السلة فاضية. أضف منتجات الأول."],
  [/already used with different/i, "الطلب ده اتأكد قبل كده. راجع صفحة طلباتك."],
  [/idempotency-key/i, "مشكلة تقنية في تأكيد الطلب. حدّث الصفحة وحاول تاني."],
  [
    /failed to fetch|network error|timeout|econnaborted/i,
    "تعذر الاتصال بالسيرفر. اتأكد من الإنترنت وحاول تاني.",
  ],
];

const FIELD_LABELS: Record<CheckoutField, string> = {
  addressId: "عنوان التوصيل",
  service: "خدمة التوصيل",
  recipientName: "اسم المستلم",
  recipientPhone: "رقم الهاتف",
};

const FIELD_PROPERTIES: Record<string, CheckoutField> = {
  addressId: "addressId",
  service: "service",
  recipientName: "recipientName",
  recipientPhone: "recipientPhone",
};

const FALLBACK = "تعذر تأكيد الطلب. راجع بيانات الطلب وحاول تاني.";

function readMessages(error: unknown): string[] {
  const data = (error as { response?: { data?: { message?: unknown } } })
    .response?.data;
  const raw = data?.message;

  if (Array.isArray(raw)) {
    return raw.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );
  }

  if (typeof raw === "string" && raw.trim().length > 0) {
    return [raw];
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return [error.message];
  }

  return [];
}

export function checkoutFailure(error: unknown): CheckoutFailure {
  const failure: CheckoutFailure = { form: null, fields: {} };
  const messages = readMessages(error);

  if (messages.length === 0) {
    failure.form = FALLBACK;
    return failure;
  }

  for (const message of messages) {
    const property = message.split(" ")[0];
    const field = FIELD_PROPERTIES[property];

    if (field && /\bmust\b|\bshould not\b|\bproperty\b/i.test(message)) {
      failure.fields[field] = `راجع ${FIELD_LABELS[field]} وتأكد إنه مكتوب صح.`;
      continue;
    }

    const rule = RULES.find(([pattern]) => pattern.test(message));

    if (rule) {
      failure.form = rule[1];
    }
  }

  if (!failure.form && Object.keys(failure.fields).length === 0) {
    failure.form = FALLBACK;
  }

  return failure;
}
