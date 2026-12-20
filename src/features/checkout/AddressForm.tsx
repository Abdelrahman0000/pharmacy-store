import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { LocateFixed } from 'lucide-react';
import { catalogApi, accountApi } from '../../lib/endpoints';
import { useToast } from '../../components/Toaster';
import type { AddressLabel, CreateAddressPayload } from '../../types/api';

const addressSchema = z.object({
  label: z.enum(['HOME', 'WORK', 'OTHER']),
  zoneId: z.coerce.number().int().min(1, 'اختر المنطقة'),
  street: z.string().trim().min(2, 'اكتب اسم الشارع'),
  buildingNumber: z.string().trim().min(1, 'رقم المبنى مطلوب'),
  floor: z.string().trim().optional(),
  apartment: z.string().trim().optional(),
  landmark: z.string().trim().optional(),
  latitude: z.coerce.number().min(-90, 'حدّد الموقع').max(90, 'حدد الموقع'),
  longitude: z.coerce.number().min(-180, 'حدّد الموقع').max(180, 'حدد الموقع'),
  isPrimary: z.boolean().optional(),
});

type FormState = {
  label: AddressLabel;
  zoneId: string;
  street: string;
  buildingNumber: string;
  floor: string;
  apartment: string;
  landmark: string;
  latitude: string;
  longitude: string;
  isPrimary: boolean;
};

const INITIAL: FormState = {
  label: 'HOME',
  zoneId: '',
  street: '',
  buildingNumber: '',
  floor: '',
  apartment: '',
  landmark: '',
  latitude: '',
  longitude: '',
  isPrimary: false,
};

export function AddressForm({ onCreated, onCancel }: { onCreated: () => void; onCancel?: () => void }) {
  const zonesQuery = useQuery({ queryKey: ['zones'], queryFn: catalogApi.zones, staleTime: 5 * 60_000 });
  const zones = zonesQuery.data ?? [];
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const { notify } = useToast();

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const locate = () => {
    if (!navigator.geolocation) {
      notify('المتصفح لا يدعم تحديد الموقع', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        update('latitude', position.coords.latitude.toFixed(7));
        update('longitude', position.coords.longitude.toFixed(7));
        setLocating(false);
      },
      () => {
        setLocating(false);
        notify('تعذّر قراءة موقعك. يمكنك إدخال الإحداثيات يدويًا.', 'error');
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = addressSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload: CreateAddressPayload = {
        label: parsed.data.label,
        zoneId: parsed.data.zoneId,
        street: parsed.data.street,
        buildingNumber: parsed.data.buildingNumber,
        floor: parsed.data.floor || undefined,
        apartment: parsed.data.apartment || undefined,
        landmark: parsed.data.landmark || undefined,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        isPrimary: parsed.data.isPrimary,
      };
      await accountApi.createAddress(payload);
      setForm(INITIAL);
      notify('أُضيف العنوان');
      onCreated();
    } catch (error) {
      notify(error instanceof Error ? error.message : 'تعذر إضافة العنوان', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <label className="field">
        <span className="field__label">نوع العنوان</span>
        <select className="select" value={form.label} onChange={(event) => update('label', event.target.value as AddressLabel)}>
          <option value="HOME">المنزل</option>
          <option value="WORK">العمل</option>
          <option value="OTHER">آخر</option>
        </select>
      </label>

      <label className="field">
        <span className="field__label">المنطقة</span>
        <select className="select" value={form.zoneId} onChange={(event) => update('zoneId', event.target.value)}>
          <option value="">اختر المنطقة</option>
          {zones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.governorate} — {zone.city} — {zone.name}
            </option>
          ))}
        </select>
        {errors.zoneId ? <span className="field__error">{errors.zoneId}</span> : null}
        {zones.length === 0 && !zonesQuery.isLoading ? (
          <span className="field__hint">لا توجد مناطق تغطية مسجّلة بعد.</span>
        ) : null}
      </label>

      <label className="field">
        <span className="field__label">الشارع</span>
        <input className="input" value={form.street} onChange={(event) => update('street', event.target.value)} />
        {errors.street ? <span className="field__error">{errors.street}</span> : null}
      </label>

      <label className="field">
        <span className="field__label">رقم المبنى</span>
        <input className="input" value={form.buildingNumber} onChange={(event) => update('buildingNumber', event.target.value)} />
        {errors.buildingNumber ? <span className="field__error">{errors.buildingNumber}</span> : null}
      </label>

      <label className="field">
        <span className="field__label">الدور (اختياري)</span>
        <input className="input" value={form.floor} onChange={(event) => update('floor', event.target.value)} />
      </label>

      <label className="field">
        <span className="field__label">الشقة (اختياري)</span>
        <input className="input" value={form.apartment} onChange={(event) => update('apartment', event.target.value)} />
      </label>

      <label className="field">
        <span className="field__label">علامة مميزة (اختياري)</span>
        <input className="input" value={form.landmark} onChange={(event) => update('landmark', event.target.value)} />
      </label>

      <div className="field">
        <span className="field__label">إحداثيات العنوان</span>
        <div className="form-grid">
          <input
            className="input"
            placeholder="خط العرض"
            dir="ltr"
            value={form.latitude}
            onChange={(event) => update('latitude', event.target.value)}
          />
          <input
            className="input"
            placeholder="خط الطول"
            dir="ltr"
            value={form.longitude}
            onChange={(event) => update('longitude', event.target.value)}
          />
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={locate} disabled={locating}>
          <LocateFixed size={14} strokeWidth={1.7} />
          {locating ? 'جارٍ تحديد الموقع…' : 'استخدم موقعي الحالي'}
        </button>
        {errors.latitude || errors.longitude ? (
          <span className="field__error">{errors.latitude ?? errors.longitude}</span>
        ) : (
          <span className="field__hint">يحتاج الخادم إحداثيات لكل عنوان؛ لا يوجد خدمة تحويل للعناوين بعد.</span>
        )}
      </div>

      <div className="field" style={{ alignSelf: 'end' }}>
        <label className="filters__option">
          <input type="checkbox" checked={form.isPrimary} onChange={(event) => update('isPrimary', event.target.checked)} />
          <span>اجعله العنوان الأساسي</span>
        </label>
      </div>

      <div style={{ display: 'flex', gap: '0.7rem', gridColumn: '1 / -1' }}>
        <button type="submit" className="btn btn--sm" disabled={submitting}>
          {submitting ? 'جارٍ الحفظ…' : 'حفظ العنوان'}
        </button>
        {onCancel ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>
            إلغاء
          </button>
        ) : null}
      </div>
    </form>
  );
}
