import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { CartDrawer } from '../cart/CartDrawer';
import { BranchDialog } from '../branch/BranchDialog';

type UiContextValue = {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  branchPromptOpen: boolean;
  openBranchPrompt: () => void;
  closeBranchPrompt: () => void;
};

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [branchPromptOpen, setBranchPromptOpen] = useState(false);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openBranchPrompt = useCallback(() => setBranchPromptOpen(true), []);
  const closeBranchPrompt = useCallback(() => setBranchPromptOpen(false), []);

  const value = useMemo<UiContextValue>(
    () => ({ cartOpen, openCart, closeCart, branchPromptOpen, openBranchPrompt, closeBranchPrompt }),
    [cartOpen, openCart, closeCart, branchPromptOpen, openBranchPrompt, closeBranchPrompt],
  );

  return (
    <UiContext.Provider value={value}>
      {children}
      <CartDrawer />
      <BranchDialog />
    </UiContext.Provider>
  );
}

export function useUi(): UiContextValue {
  const context = useContext(UiContext);
  if (!context) {
    throw new Error('useUi must be used inside UiProvider');
  }
  return context;
}
