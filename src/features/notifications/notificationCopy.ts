type Copy = { title: string; body: string };

const COPY: Record<string, Copy> = {
  ORDER_CREATED: {
    title: "تم استلام طلبك",
    body: "استلمنا طلبك والفرع بيبدأ يجهزه دلوقتي.",
  },
  ORDER_PREPARING: {
    title: "طلبك قيد التجهيز",
    body: "الفرع بيجهّز طلبك حاليًا، وهنبلغك أول ما يبقى جاهز.",
  },
  ORDER_READY: {
    title: "طلبك جاهز",
    body: "طلبك جاهز للخروج للتوصيل من الفرع.",
  },
  ORDER_OUT_FOR_DELIVERY: {
    title: "طلبك في الطريق",
    body: "المندوب استلم طلبك وهو في الطريق ليك.",
  },
  ORDER_DELIVERED: {
    title: "تم توصيل طلبك",
    body: "طلبك وصل. شكرًا لثقتك في Pharmora.",
  },
  DELIVERY_FAILED: {
    title: "تعذر توصيل الطلب",
    body: "محاولة التوصيل ما نجحتش. تواصل مع الفرع لإعادة الجدولة.",
  },
  RETURN_RECEIVED: {
    title: "تم استلام المرتجع",
    body: "استلمنا المرتجع بتاعك، وهنراجع الطلب ونبلغك بالنتيجة.",
  },
  ORDER_CANCELLED: {
    title: "تم إلغاء الطلب",
    body: "طلبك اتلغى. لو ده مش متوقع، تواصل مع الفرع.",
  },
  PAYMENT_COLLECTED: {
    title: "تم تحصيل قيمة الطلب",
    body: "تم تسجيل دفع قيمة الطلب نقدًا عند الاستلام.",
  },
  DRIVER_ASSIGNED: {
    title: "تم تعيين مندوب",
    body: "فيه مندوب اتخصص لتوصيل الطلب.",
  },
  BRANCH_MANAGER_APPOINTED: {
    title: "تعيين مدير فرع",
    body: "تم تعيينك مديرًا للفرع.",
  },
  BRANCH_MANAGER_DEACTIVATED: {
    title: "إيقاف إدارة فرع",
    body: "تم إيقاف إدارتك للفرع.",
  },
  BRANCH_MANAGER_TRANSFERRED: {
    title: "نقل بين الفروع",
    body: "تم نقلك لإدارة فرع آخر.",
  },
  EMPLOYEE_APPOINTED: {
    title: "تعيين موظف",
    body: "تم تعيين موظف جديد في الفرع.",
  },
  EMPLOYEE_DEACTIVATED: {
    title: "إيقاف موظف",
    body: "تم إيقاف حساب موظف في الفرع.",
  },
  EMPLOYEE_JOB_TITLE_CHANGED: {
    title: "تغيير المسمى الوظيفي",
    body: "تم تحديث المسمى الوظيفي لموظف.",
  },
  EMPLOYEE_BRANCH_CHANGED: { title: "نقل موظف", body: "تم نقل موظف لفرع آخر." },
};

export function notificationTitle(type: string, fallback: string): string {
  return COPY[type]?.title ?? fallback;
}

export function notificationBody(type: string, fallback: string): string {
  return COPY[type]?.body ?? fallback;
}

export function notificationIcon(
  type: string,
): "order" | "delivery" | "account" {
  if (
    type.startsWith("ORDER_") ||
    type === "PAYMENT_COLLECTED" ||
    type === "RETURN_RECEIVED"
  ) {
    return "order";
  }
  if (type.startsWith("DELIVERY_") || type === "DRIVER_ASSIGNED") {
    return "delivery";
  }
  return "account";
}
