import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Wordmark } from "../components/Wordmark";
import { useCart } from "../features/cart/useCart";
import { useUi } from "../features/ui/UiProvider";
import { usePresence } from "../features/ui/usePresence";
import { useAuth } from "../features/auth/AuthProvider";
import { useUnreadCount } from "../features/notifications/useNotifications";

type NavItem = {
  to: string;
  label: string;
  end?: boolean;
  hash?: boolean;
};

const LINKS: NavItem[] = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/products", label: "المنتجات" },
  { to: "/categories", label: "الأقسام" },
  { to: "/#services", label: "خدماتنا", hash: true },
  { to: "/branches", label: "الفروع" },
  { to: "/about", label: "عنّا" },
  { to: "/contact", label: "تواصل" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuPresence = usePresence(menuOpen);
  const [term, setTerm] = useState("");
  const { view } = useCart();
  const { openCart, openNotifications } = useUi();
  const unreadQuery = useUnreadCount();
  const unreadCount = unreadQuery.data?.count ?? 0;
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    setMenuOpen(false);
    if (query.length === 0) {
      navigate("/search");
      return;
    }
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const openCartFromMenu = () => {
    setMenuOpen(false);
    openCart();
  };

  return (
    <header
      className={`site-header${scrolled ? " site-header--scrolled" : ""}`}
    >
      <div className="container container--wide site-header__inner">
        <button
          type="button"
          className="icon-btn site-header__menu"
          onClick={() => setMenuOpen(true)}
          aria-label="فتح القائمة"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
        >
          <Menu size={20} strokeWidth={1.7} />
        </button>

        <div className="site-header__brand">
          <Wordmark />
        </div>

        <nav className="site-nav" aria-label="التنقل الرئيسي">
          {LINKS.map((link) =>
            link.hash ? (
              <Link key={link.to} to={link.to} className="site-nav__link">
                {link.label}
              </Link>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `site-nav__link${isActive ? " site-nav__link--active" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="site-header__actions">
          <form className="header-search" onSubmit={submitSearch} role="search">
            <Search size={15} strokeWidth={1.7} aria-hidden="true" />
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="ابحث عن دواء أو منتج عناية..."
              aria-label="ابحث في Pharmora"
            />
          </form>
          <button
            type="button"
            className="icon-btn"
            onClick={openCart}
            aria-label="سلة الطلب"
          >
            <ShoppingBag size={18} strokeWidth={1.7} />
            {view.count > 0 ? (
              <span className="icon-btn__count">{view.count}</span>
            ) : null}
          </button>
          {isAuthenticated ? (
            <button
              type="button"
              className="icon-btn"
              onClick={openNotifications}
              aria-label={
                unreadCount > 0
                  ? `الإشعارات، ${unreadCount} غير مقروء`
                  : "الإشعارات"
              }
            >
              <Bell size={18} strokeWidth={1.7} />
              {unreadCount > 0 ? (
                <span className="icon-btn__count">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </button>
          ) : null}
          <Link
            to={isAuthenticated ? "/account" : "/login"}
            className="icon-btn"
            aria-label={isAuthenticated ? "حسابي" : "تسجيل الدخول"}
          >
            <User size={18} strokeWidth={1.7} />
          </Link>
        </div>
      </div>

      {menuPresence.mounted ? (
        <div
          className={`mobile-menu mobile-menu--${menuPresence.state}`}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل"
        >
          <button
            type="button"
            className="mobile-menu__scrim"
            aria-label="إغلاق"
            onClick={() => setMenuOpen(false)}
          />
          <div className="mobile-menu__panel">
            <div className="mobile-menu__head">
              <Wordmark />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق"
              >
                <X size={18} strokeWidth={1.7} />
              </button>
            </div>

            <form
              className="header-search header-search--mobile"
              onSubmit={submitSearch}
              role="search"
            >
              <Search size={15} strokeWidth={1.7} aria-hidden="true" />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="ابحث عن دواء أو منتج عناية..."
                aria-label="ابحث في Pharmora"
              />
            </form>

            <nav className="mobile-menu__nav" aria-label="التنقل">
              {LINKS.map((link) =>
                link.hash ? (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="mobile-menu__link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      `mobile-menu__link${isActive ? " mobile-menu__link--active" : ""}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </NavLink>
                ),
              )}
            </nav>

            <div className="mobile-menu__foot">
              <Link
                to={isAuthenticated ? "/account" : "/login"}
                className="btn btn--block"
                onClick={() => setMenuOpen(false)}
              >
                {isAuthenticated ? "حسابي" : "تسجيل الدخول"}
              </Link>
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={openCartFromMenu}
              >
                <ShoppingBag size={16} strokeWidth={1.7} aria-hidden="true" />
                سلة الطلب{view.count > 0 ? ` (${view.count})` : ""}
              </button>
              <Link
                to="/orders"
                className="mobile-menu__footlink"
                onClick={() => setMenuOpen(false)}
              >
                طلباتي
              </Link>
              {isAuthenticated ? (
                <button
                  type="button"
                  className="mobile-menu__footlink mobile-menu__footlink--button"
                  onClick={() => {
                    setMenuOpen(false);
                    openNotifications();
                  }}
                >
                  الإشعارات{unreadCount > 0 ? ` (${unreadCount})` : ""}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
