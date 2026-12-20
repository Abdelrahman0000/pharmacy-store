import { useCallback } from 'react';
import { useCart } from './useCart';
import { useUi } from '../ui/UiProvider';
import { useToast } from '../../components/Toaster';

export function useAddToCart() {
  const { add } = useCart();
  const { openCart, openBranchPrompt } = useUi();
  const { notify } = useToast();

  return useCallback(
    async (productId: number, quantity = 1) => {
      try {
        const result = await add(productId, quantity);
        if (result === 'need-branch') {
          openBranchPrompt();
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
    [add, openCart, openBranchPrompt, notify],
  );
}
