const RULES: Array<[RegExp, string]> = [
  [/email is not verified/i, 'لازم تأكد بريدك الإلكتروني الأول. افتح الرسالة اللي وصلك واضغط رابط التحقق، وبعدها سجّل الدخول.'],
  [/invalid email or password/i, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'],
  [/user with this email already exists/i, 'فيه حساب مسجل بالبريد الإلكتروني ده بالفعل. جرّب تسجيل الدخول.'],
  [/user with this phone number already exists/i, 'رقم الهاتف ده مستخدم في حساب تاني.'],
  [/token has expired/i, 'الرابط انتهت صلاحيته. اطلب رابط جديد.'],
  [/invalid or expired token/i, 'الرابط غير صالح أو انتهت صلاحيته.'],
  [/account is deactivated/i, 'الحساب موقوف حاليًا. تواصل مع خدمة العملاء.'],
  [/failed to send/i, 'تم إنشاء الحساب لكن إرسال رسالة التحقق لم يكتمل. تواصل مع خدمة العملاء لتفعيل الحساب.'],
  [/failed to fetch|network error|timeout|econnaborted/i, 'تعذر الاتصال بالسيرفر. اتأكد من الإنترنت وحاول تاني.'],
];

function readMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const response = (error as { response?: { data?: unknown } }).response;
    const data = response?.data;
    if (typeof data === 'string' && data.trim().length > 0) {
      return data;
    }
    if (data && typeof data === 'object') {
      const raw = (data as { message?: unknown }).message;
      if (typeof raw === 'string' && raw.trim().length > 0) {
        return raw;
      }
      if (Array.isArray(raw)) {
        return raw.filter((item): item is string => typeof item === 'string').join('، ');
      }
    }
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return '';
}

export function authError(error: unknown, fallback: string): string {
  const message = readMessage(error);
  for (const [pattern, text] of RULES) {
    if (pattern.test(message)) {
      return text;
    }
  }
  const arabic = /[\u0600-\u06FF]/.test(message);
  const latin = /[A-Za-z]{4,}/.test(message);
  if (message.trim().length > 0 && arabic && !latin) {
    return message;
  }
  return fallback;
}
