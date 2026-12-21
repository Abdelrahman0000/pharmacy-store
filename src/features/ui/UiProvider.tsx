import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CartDrawer } from "../cart/CartDrawer";
import { BranchDialog } from "../branch/BranchDialog";
import { NotificationsDrawer } from "../notifications/NotificationsDrawer";

type UiContextValue = {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  branchPromptOpen: boolean;
  openBranchPrompt: () => void;
  closeBranchPrompt: () => void;
  notificationsOpen: boolean;
  openNotifications: () => void;
  closeNotifications: () => void;
};

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [branchPromptOpen, setBranchPromptOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openBranchPrompt = useCallback(() => setBranchPromptOpen(true), []);
  const closeBranchPrompt = useCallback(() => setBranchPromptOpen(false), []);
  const openNotifications = useCallback(() => setNotificationsOpen(true), []);
  const closeNotifications = useCallback(() => setNotificationsOpen(false), []);

  const value = useMemo<UiContextValue>(
    () => ({
      cartOpen,
      openCart,
      closeCart,
      branchPromptOpen,
      openBranchPrompt,
      closeBranchPrompt,
      notificationsOpen,
      openNotifications,
      closeNotifications,
    }),
    [
      cartOpen,
      openCart,
      closeCart,
      branchPromptOpen,
      openBranchPrompt,
      closeBranchPrompt,
      notificationsOpen,
      openNotifications,
      closeNotifications,
    ],
  );

  return (
    <UiContext.Provider value={value}>
      {children}
      <CartDrawer />
      <NotificationsDrawer />
      <BranchDialog />
    </UiContext.Provider>
  );
}

export function useUi(): UiContextValue {
  const context = useContext(UiContext);
  if (!context) {
    throw new Error("useUi must be used inside UiProvider");
  }
  return context;
}
