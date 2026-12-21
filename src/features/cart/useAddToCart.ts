import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from './useCart';
import { useUi } from '../ui/UiProvider';
import { useToast } from '../../components/Toaster';
import { storePendingCartItem } from './pendingCart';

export {
  clearPendingCartItem,
  readPendingCartItem,
  recoverPendingCartItem,
} from './pendingCart';
export type { PendingCartItem } from './pendingCart';

export function useAddToCart() {
  const { add } = useCart();
  const { openCart, openBranchPrompt } = useUi();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    async (productId: number, quantity = 1) => {
      try {
        const result = await add(productId, quantity);
        if (result === 'need-auth') {
          storePendingCartItem({ productId, quantity });
          notify('سجل دخولك عشان تضيف للسلة');
          navigate(`/login?redirect=${encodeURIComponent(`${location.pathname}${location.search}`)}`);
          return result;
        }
        if (result === 'need-branch') {
          openBranchPrompt();
          return result;
        }
        if (result === 'need-delivery-branch') {
          notify('الفرع المحدد لا يقدم خدمة التوصيل، اختر فرعًا آخر لإتمام الطلب', 'error');
          openBranchPrompt();
          return result;
        }
        if (result === 'branch-conflict') {
          notify('سلتك فيها منتجات من فرع آخر. امسح السلة أولًا ثم أضف من الفرع الجديد', 'error');
          openCart();
          return result;
        }
        if (result === 'unavailable') {
          notify('هذا المنتج غير متاح في الفرع المحدد', 'error');
          return result;
        }
        notify('أُضيف إلى السلة');
        openCart();
        return result;
      } catch (error) {
        notify(error instanceof Error ? error.message : 'تعذر إضافة المنتج', 'error');
        return 'unavailable' as const;
      }
    },
    [add, openCart, openBranchPrompt, notify, navigate, location.pathname, location.search],
  );
}
