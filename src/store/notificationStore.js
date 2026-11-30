import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// 예전 버전은 알림 배열을 "notifications" 키에 그대로 저장했다. 처음 한 번만 옮겨 온다.
function loadLegacyNotifications() {
  try {
    const legacy = JSON.parse(localStorage.getItem("notifications") ?? "null");
    if (Array.isArray(legacy)) {
      localStorage.removeItem("notifications");
      return legacy;
    }
  } catch {
    // 깨진 값이면 무시
  }
  return [];
}

/**
 * 알림 목록을 앱 전체에서 하나로 공유한다.
 * (예전에는 배지와 알림 모달이 각자 상태를 가져서, 모달에서 읽어도 배지 숫자가 그대로였다.)
 */
const useNotificationStore = create(
  persist(
    (set) => ({
      notifications: loadLegacyNotifications(),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications].slice(0, 50),
        })),

      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),

      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      clearAllNotifications: () => set({ notifications: [] }),
    }),
    {
      name: "notification-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useNotificationStore;
