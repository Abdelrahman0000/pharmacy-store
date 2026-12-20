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

export function authError(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : '';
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
