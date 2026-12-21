import { Route, Routes, useLocation } from "react-router-dom";
import { RouteErrorBoundary } from "./layout/RouteErrorBoundary";
import { SiteHeader } from "./layout/SiteHeader";
import { SiteFooter } from "./layout/SiteFooter";
import { AnnouncementBar } from "./layout/AnnouncementBar";
import { ScrollToTop } from "./layout/ScrollToTop";
import { HomePage } from "./features/home/HomePage";
import { CatalogPage } from "./features/catalog/CatalogPage";
import { CategoriesPage } from "./features/catalog/CategoriesPage";
import { CategoryPage } from "./features/catalog/CategoryPage";
import { SearchPage } from "./features/search/SearchPage";
import { ProductPage } from "./features/product/ProductPage";
import { CartPage } from "./features/cart/CartPage";
import { CheckoutPage } from "./features/checkout/CheckoutPage";
import { ConfirmationPage } from "./features/checkout/ConfirmationPage";
import { OrdersPage } from "./features/orders/OrdersPage";
import { OrderPage } from "./features/orders/OrderPage";
import { AccountPage } from "./features/account/AccountPage";
import { AddressesPage } from "./features/account/AddressesPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { VerifyEmailPage } from "./features/auth/VerifyEmailPage";
import { ForgotPasswordPage } from "./features/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./features/auth/ResetPasswordPage";
import { OffersPage } from "./features/catalog/OffersPage";
import { AboutPage } from "./features/home/AboutPage";
import { ContactPage } from "./features/home/ContactPage";
import { BranchesPage } from "./features/home/BranchesPage";
import { NotFoundPage } from "./features/home/NotFoundPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { useAuth } from "./features/auth/AuthProvider";

function RouteLoadingBar() {
  const { isLoading } = useAuth();

  if (!isLoading) {
    return null;
  }

  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      جارٍ تحميل حسابك…
    </div>
  );
}

export function App() {
  const location = useLocation();

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        تجاوز إلى المحتوى
      </a>
      <AnnouncementBar />
      <SiteHeader />
      <ScrollToTop />
      <RouteLoadingBar />
      <main id="main">
        <RouteErrorBoundary resetKey={location.pathname}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<CatalogPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:key" element={<CategoryPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/branches" element={<BranchesPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route
              path="/checkout"
              element={
                <RequireAuth>
                  <CheckoutPage />
                </RequireAuth>
              }
            />
            <Route
              path="/order-confirmation"
              element={
                <RequireAuth>
                  <ConfirmationPage />
                </RequireAuth>
              }
            />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderPage />} />
            <Route
              path="/account"
              element={
                <RequireAuth>
                  <AccountPage />
                </RequireAuth>
              }
            />
            <Route
              path="/account/addresses"
              element={
                <RequireAuth>
                  <AddressesPage />
                </RequireAuth>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </RouteErrorBoundary>
      </main>
      <SiteFooter />
    </div>
  );
}
