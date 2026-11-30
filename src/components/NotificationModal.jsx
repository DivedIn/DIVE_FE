import { LuBell, LuMessageCircle, LuVideo, LuX } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { useNotification } from "@hooks/useNotification";

export default function NotificationModal() {
  const navigate = useNavigate();
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
  } = useNotification();

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);

    if (
      (notification.type === "comment" ||
        notification.type === "video_upload") &&
      notification.data &&
      notification.data.videoId
    ) {
      // 전체 새로고침 없이 이동한다. (이동하면 UserNavbar가 모달을 닫는다)
      navigate(`/videos/${notification.data.videoId}`);
    }
  };

  const handleRemoveNotification = (e, notificationId) => {
    e.stopPropagation();
    removeNotification(notificationId);
  };

  const TYPE_STYLE = {
    comment: { icon: LuMessageCircle, cls: "bg-indigo-50 text-indigo-500" },
    video_upload: { icon: LuVideo, cls: "bg-emerald-50 text-emerald-500" },
  };

  return (
    <div
      className="absolute right-0 z-10 mt-2 w-[22rem] overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-gray-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h3 className="font-bold text-base text-gray-900">알림</h3>
        {notifications.length > 0 && (
          <button
            type="button"
            className="font-medium text-xs text-indigo-600 hover:text-indigo-800"
            onClick={markAllAsRead}
          >
            모두 읽음
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <LuBell size={22} />
            </span>
            <p className="font-medium text-sm text-gray-500">
              새로운 알림이 없어요
            </p>
          </div>
        ) : (
          notifications.map((notification) => {
            const style = TYPE_STYLE[notification.type] ?? {
              icon: LuBell,
              cls: "bg-gray-100 text-gray-500",
            };
            const Icon = style.icon;
            return (
              <div
                key={notification.id}
                className={`group relative flex cursor-pointer gap-3 px-4 py-3 transition-colors duration-150 hover:bg-gray-50 ${
                  notification.read ? "opacity-60" : ""
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.cls}`}
                >
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1 pr-5">
                  <p className="text-sm leading-snug text-gray-700">
                    {notification.content}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {notification.time}
                  </p>
                </div>
                {!notification.read && (
                  <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-indigo-500 group-hover:hidden" />
                )}
                <button
                  type="button"
                  aria-label="알림 삭제"
                  className="absolute right-3 top-3 hidden rounded-md p-0.5 text-gray-400 hover:bg-gray-200 hover:text-rose-500 group-hover:block"
                  onClick={(e) => handleRemoveNotification(e, notification.id)}
                >
                  <LuX size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {notifications.length > 0 && (
        <div className="flex justify-end border-t border-gray-100 px-4 py-2.5">
          <button
            type="button"
            className="font-medium text-xs text-gray-400 hover:text-rose-600"
            onClick={clearAllNotifications}
          >
            모두 삭제
          </button>
        </div>
      )}
    </div>
  );
}
