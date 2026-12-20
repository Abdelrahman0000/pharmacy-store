import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { accountApi } from '../../lib/endpoints';
import { AddressForm } from '../checkout/AddressForm';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../components/Toaster';

export function AddressesPage() {
  const queryClient = useQueryClient();
  const addressesQuery = useQuery({ queryKey: ['addresses'], queryFn: accountApi.addresses });
  const [adding, setAdding] = useState(false);
  const { notify } = useToast();
  const addresses = addressesQuery.data ?? [];

  const removeMutation = useMutation({
    mutationFn: (id: number) => accountApi.deleteAddress(id),
    onSuccess: () => {
      notify('حُذف العنوان');
      void queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (error) => notify(error instanceof Error ? error.message : 'تعذر حذف العنوان', 'error'),
  });

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/account">حسابي</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">عناويني</span>
        </nav>

        <header className="page-head">
          <h1>عناويني</h1>
          <p>العناوين المستخدمة في التوصيل، وكل عنوان مرتبط بمنطقة تغطية مسجّلة في النظام.</p>
        </header>

        <div className="account">
          <nav className="account__nav" aria-label="أقسام الحساب">
            <Link to="/account" className="account__link">
              بياناتي
            </Link>
            <Link to="/account/addresses" className="account__link account__link--active">
              عناويني
            </Link>
            <Link to="/orders" className="account__link">
              طلباتي
            </Link>
          </nav>

          <div className="account__panel">
            <section className="panel">
              <div className="panel__head">
                <h2>العناوين المحفوظة</h2>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setAdding((current) => !current)}>
                  <Plus size={14} strokeWidth={1.7} />
                  عنوان جديد
                </button>
              </div>

              {adding ? (
                <AddressForm
                  onCreated={() => {
                    setAdding(false);
                    void addressesQuery.refetch();
                  }}
                  onCancel={() => setAdding(false)}
                />
              ) : null}

              {addressesQuery.isLoading ? <div className="skeleton" style={{ height: '8rem' }} /> : null}

              {!addressesQuery.isLoading && addresses.length === 0 && !adding ? (
                <EmptyState compact title="لا عناوين بعد" body="أضف عنوانًا لتتمكن من إتمام الطلبات." />
              ) : null}

              <div className="address-grid">
                {addresses.map((address) => (
                  <div key={address.id} className="address-option">
                    <div className="panel__head">
                      <span className="address-option__label">
                        {address.label === 'HOME' ? 'المنزل' : address.label === 'WORK' ? 'العمل' : 'عنوان آخر'}
                        {address.isPrimary ? <span className="tag tag--mint">أساسي</span> : null}
                      </span>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="حذف العنوان"
                        onClick={() => removeMutation.mutate(address.id)}
                      >
                        <Trash2 size={15} strokeWidth={1.6} />
                      </button>
                    </div>
                    <span className="address-option__body">
                      {address.street}، مبنى {address.buildingNumber}
                      {address.floor ? `، دور ${address.floor}` : ''}
                      {address.apartment ? `، شقة ${address.apartment}` : ''}
                      {address.landmark ? ` — ${address.landmark}` : ''}
                    </span>
                    <span className="address-option__zone">
                      {address.zone.governorate} — {address.zone.city} — {address.zone.name}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
