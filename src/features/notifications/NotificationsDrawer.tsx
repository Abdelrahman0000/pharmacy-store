import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  BellOff,
  CheckCheck,
  Package,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { useUi } from "../ui/UiProvider";
import { usePresence } from "../ui/usePresence";
import { useAuth } from "../auth/AuthProvider";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationFeed,
} from "./useNotifications";
import {
  notificationBody,
  notificationIcon,
  notificationTitle,
} from "./notificationCopy";
import { formatDateTime } from "../../lib/format";

export function NotificationsDrawer() {
  const { notificationsOpen, closeNotifications } = useUi();
  const { mounted, state } = usePresence(notificationsOpen);
  const { isAuthenticated } = useAuth();
  const feed = useNotificationFeed(notificationsOpen);
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  useEffect(() => {
    if (!notificationsOpen) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeNotifications();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [notificationsOpen, closeNotifications]);

  if (!mounted) {
    return null;
  }

  const items = feed.data?.data ?? [];
  const unread = feed.data?.meta.unreadCount ?? 0;

  const icon = (type: string) => {
    const kind = notificationIcon(type);
    if (kind === "order") {
      return <Package size={18} strokeWidth={1.7} aria-hidden="true" />;
    }
    if (kind === "delivery") {
      return <Truck size={18} strokeWidth={1.7} aria-hidden="true" />;
    }
    return <UserRound size={18} strokeWidth={1.7} aria-hidden="true" />;
  };

  return (
    <div
      className={`drawer drawer--${state}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
    >
      <button
        type="button"
        className="drawer__scrim"
        aria-label="إغلاق الإشعارات"
        onClick={closeNotifications}
      />
      <aside className="drawer__panel">
        <header className="drawer__head">
          <div>
            <p className="eyebrow eyebrow--plain">حسابك</p>
            <h2 id="notifications-title">الإشعارات</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={closeNotifications}
            aria-label="إغلاق"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </header>

        {!isAuthenticated ? (
          <div className="drawer__empty">
            <Bell size={28} strokeWidth={1.2} />
            <p>سجّل دخولك عشان تشوف إشعارات طلباتك.</p>
            <Link
              to="/login"
              className="btn btn--sm"
              onClick={closeNotifications}
            >
              تسجيل الدخول
            </Link>
          </div>
        ) : feed.isLoading ? (
          <div className="notif-list" aria-busy="true">
            {[0, 1, 2].map((key) => (
              <div key={key} className="notif-row notif-row--skeleton">
                <span className="skeleton notif-row__skeleton-line" />
              </div>
            ))}
          </div>
        ) : feed.isError ? (
          <div className="drawer__empty" role="alert">
            <BellOff size={28} strokeWidth={1.2} />
            <p>تعذر تحميل الإشعارات. حاول تاني.</p>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void feed.refetch()}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer__empty">
            <Bell size={28} strokeWidth={1.2} />
            <p>مفيش إشعارات لحد الآن.</p>
            <Link
              to="/products"
              className="btn btn--ghost btn--sm"
              onClick={closeNotifications}
            >
              تسوّق من الكتالوج
            </Link>
          </div>
        ) : (
          <>
            <div className="notif-toolbar">
              <span className="notif-toolbar__count">
                {unread > 0 ? `${unread} غير مقروء` : "كله مقروء"}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={unread === 0 || markAll.isPending}
                onClick={() => markAll.mutate()}
              >
                <CheckCheck size={15} strokeWidth={1.7} aria-hidden="true" />
                تعليم الكل كمقروء
              </button>
            </div>

            <ul className="notif-list">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`notif-row${item.isRead ? "" : " notif-row--unread"}`}
                >
                  <span className="notif-row__icon" aria-hidden="true">
                    {icon(item.type)}
                  </span>
                  <div className="notif-row__body">
                    <p className="notif-row__title">
                      {notificationTitle(item.type, item.title)}
                    </p>
                    <p className="notif-row__text">
                      {notificationBody(item.type, item.body)}
                    </p>
                    <p className="notif-row__meta">
                      {formatDateTime(item.createdAt)}
                    </p>
                    <div className="notif-row__actions">
                      {item.orderId ? (
                        <Link
                          to={`/orders/${item.orderId}`}
                          className="notif-row__link"
                          onClick={() => {
                            if (!item.isRead) {
                              markRead.mutate(item.id);
                            }
                            closeNotifications();
                          }}
                        >
                          عرض الطلب
                        </Link>
                      ) : null}
                      {!item.isRead ? (
                        <button
                          type="button"
                          className="notif-row__mark"
                          disabled={markRead.isPending}
                          onClick={() => markRead.mutate(item.id)}
                        >
                          تعليم كمقروء
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}
