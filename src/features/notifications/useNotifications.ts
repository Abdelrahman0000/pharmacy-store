import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "../../lib/endpoints";
import { useAuth } from "../auth/AuthProvider";

export const NOTIFICATIONS_KEY = "notifications";

export function useUnreadCount() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [NOTIFICATIONS_KEY, "unread"],
    queryFn: notificationsApi.unreadCount,
    enabled: isAuthenticated,
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

export function useNotificationFeed(enabled: boolean, unreadOnly = false) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: [NOTIFICATIONS_KEY, "feed", unreadOnly],
    queryFn: () => notificationsApi.list(1, 30, unreadOnly),
    enabled: isAuthenticated && enabled,
    staleTime: 15_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => notificationsApi.markRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });
    },
  });
}
