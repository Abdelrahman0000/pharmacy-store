import { useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { useBranch } from './BranchProvider';
import { useUi } from '../ui/UiProvider';
import { usePresence } from '../ui/usePresence';

export function BranchDialog() {
  const { branchPromptOpen, closeBranchPrompt } = useUi();
  const { mounted, state } = usePresence(branchPromptOpen);
  const { branches, selectBranch, isLoading } = useBranch();
  const deliveryBranches = branches.filter((branch) => branch.deliveryEnabled);

  useEffect(() => {
    if (!branchPromptOpen) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeBranchPrompt();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [branchPromptOpen, closeBranchPrompt]);

  if (!mounted) {
    return null;
  }

  return (
    <div className={`dialog dialog--${state}`} role="dialog" aria-modal="true" aria-labelledby="branch-dialog-title">
      <button type="button" className="dialog__scrim" aria-label="إغلاق" onClick={closeBranchPrompt} />
      <div className="dialog__panel">
        <div className="dialog__head">
          <div>
            <p className="eyebrow eyebrow--plain">اختيار الفرع</p>
            <h2 id="branch-dialog-title">من أي فرع تريد الطلب؟</h2>
          </div>
          <button type="button" className="icon-btn" onClick={closeBranchPrompt} aria-label="إغلاق">
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>
        <p className="muted small">
          الأسعار والتوافر تُعرض بحسب الفرع. اختر الفرع الأقرب إليك للمتابعة.
        </p>
        {isLoading ? <div className="skeleton" style={{ height: '6rem' }} /> : null}
        {!isLoading && deliveryBranches.length === 0 ? (
          <p className="notice">لا توجد فروع مفعّلة للتوصيل حاليًا. تُضاف الفروع من لوحة إدارة الصيدلية.</p>
        ) : null}
        <ul className="branch-list">
          {deliveryBranches.map((branch) => (
            <li key={branch.id}>
              <button
                type="button"
                className="branch-option"
                onClick={() => {
                  selectBranch(branch.id);
                  closeBranchPrompt();
                }}
              >
                <span className="branch-option__icon">
                  <MapPin size={16} strokeWidth={1.6} />
                </span>
                <span>
                  <span className="branch-option__name">{branch.name}</span>
                  <span className="branch-option__address">{branch.address}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
