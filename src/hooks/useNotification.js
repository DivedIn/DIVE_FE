import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { EventSourcePolyfill } from "event-source-polyfill";
import useAuthStore from "@store/authStore";
import useNotificationStore from "@store/notificationStore";

/**
 * 알림 목록과 조작 함수. 여러 컴포넌트에서 불러도 같은 목록을 본다.
 */
export function useNotification() {
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const removeNotification = useNotificationStore((s) => s.removeNotification);
  const clearAllNotifications = useNotificationStore(
    (s) => s.clearAllNotifications,
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
  };
}

const commentContent = (data) => {
  const contents = data.contents ?? "";
  const preview =
    contents.length > 30 ? `${contents.substring(0, 30)}...` : contents;
  return `${data.nickname || data.username}님이 '${data.videoName}' 영상에 댓글을 남겼습니다: ${preview}`;
};

const showBrowserNotification = (title, body) => {
  if (
    typeof Notification !== "undefined" &&
    Notification.permission === "granted"
  ) {
    new Notification(title, { body });
  }
};

/**
 * 서버 알림(SSE) 연결. 앱에서 한 곳(UserNavbar)에서만 부른다.
 * (예전에는 알림을 쓰는 컴포넌트마다 연결을 따로 열어 사용자당 연결이 2개씩 생겼다.)
 */
export function useNotificationStream() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const addNotification = useNotificationStore((s) => s.addNotification);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) return;

    const baseUrl = import.meta.env.VITE_API_URL || "";
    const eventSource = new EventSourcePolyfill(
      `${baseUrl}/notification/subscribe`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        withCredentials: true,
        // 서버가 주기적으로 빈 이벤트를 보내지 않아서, 기본값(45초)이면 알림이 없을 때마다
        // 연결을 끊고 다시 맺는다. nginx 타임아웃(1시간)보다 짧게 넉넉히 잡는다.
        heartbeatTimeout: 55 * 60 * 1000,
      },
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "connected" || !data.commentId) return;
        addNotification({
          id: `comment-${data.commentId}-${Date.now()}`,
          type: "comment",
          content: commentContent(data),
          time: new Date(data.createdAt ?? Date.now()).toLocaleString(),
          read: false,
          data,
        });
      } catch (error) {
        console.error("알림 데이터 파싱 오류:", error);
      }
    };

    eventSource.addEventListener("video-processed", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (!["COMPLETED", "NO_RESPONSE", "ERROR"].includes(data?.status))
          return;
        // 영상 상세 화면을 열어 둔 채로 처리가 끝나면, 다시 불러와야 피드백이 보인다.
        queryClient.invalidateQueries({ queryKey: ["video", String(data.videoId)] });
        queryClient.invalidateQueries({ queryKey: ["videos"] });
        const message = data.message || "비디오 처리 관련 알림입니다.";
        addNotification({
          id: `video-${data.videoId}-${Date.now()}`,
          type: "video_upload",
          content: message,
          time: new Date().toLocaleString(),
          read: false,
          data: { videoId: data.videoId, feedbackId: data.feedbackId },
        });
        showBrowserNotification("비디오 처리 알림", message);
      } catch (error) {
        console.error("비디오 알림 데이터 파싱 오류:", error);
      }
    });

    eventSource.addEventListener("new-comment", (event) => {
      try {
        const data = JSON.parse(event.data);
        const content = commentContent(data);
        addNotification({
          id: `comment-${data.commentId}-${Date.now()}`,
          type: "comment",
          content,
          time: new Date().toLocaleString(),
          read: false,
          data,
        });
        showBrowserNotification("새 댓글", content);
      } catch (error) {
        console.error("댓글 알림 데이터 파싱 오류:", error);
      }
    });

    eventSource.onerror = (error) => {
      // 연결이 끊기면 라이브러리가 알아서 다시 연결한다.
      console.warn("SSE 연결 오류(자동 재연결):", error);
    };

    return () => eventSource.close();
  }, [accessToken, addNotification, queryClient]);
}
