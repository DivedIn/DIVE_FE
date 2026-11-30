import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { LuBell, LuUser } from "react-icons/lu";
import useAuthStore from "@store/authStore";
import UserModal from "@components/UserModal";
import NotificationModal from "@components/NotificationModal";
import { useNotification, useNotificationStream } from "@hooks/useNotification";

export default function UserNavbar() {
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  useNotificationStream(); // 서버 알림 연결은 여기서 한 번만 연다
  const { unreadCount } = useNotification();
  const userInfo = useAuthStore((state) => state.userInfo);
  const [avatarError, setAvatarError] = useState(false);

  const userButtonRef = useRef(null);
  const notificationButtonRef = useRef(null);
  const userModalRef = useRef(null);
  const notificationModalRef = useRef(null);

  // 페이지(주소)가 바뀌면 열려 있던 모달을 닫는다.
  const { pathname, search } = useLocation();
  useEffect(() => {
    setIsUserModalOpen(false);
    setIsNotificationModalOpen(false);
  }, [pathname, search]);

  const toggleUserModal = (e) => {
    e.stopPropagation();
    setIsUserModalOpen(!isUserModalOpen);
    setIsNotificationModalOpen(false);
  };

  const toggleNotificationModal = (e) => {
    e.stopPropagation();
    setIsNotificationModalOpen(!isNotificationModalOpen);
    setIsUserModalOpen(false);
  };

  // 모달 바깥을 누르면 닫는다.
  // 두 모달은 동시에 열리지 않아서 닫힌 쪽 ref는 항상 null이다. 그래서 각각 따로 검사한다.
  // (예전에는 네 ref가 모두 있어야 닫히는 조건이라, 실제로는 한 번도 닫히지 않았다.)
  useEffect(() => {
    const isInside = (ref, target) => ref.current?.contains(target);

    const handleClickOutside = (e) => {
      if (
        !isInside(userButtonRef, e.target) &&
        !isInside(userModalRef, e.target)
      ) {
        setIsUserModalOpen(false);
      }
      if (
        !isInside(notificationButtonRef, e.target) &&
        !isInside(notificationModalRef, e.target)
      ) {
        setIsNotificationModalOpen(false);
      }
    };

    // 누르는 순간(mousedown) 기준으로 판단해서, 모달 안에서 드래그하다 밖에서 놓아도 닫히지 않게 한다.
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="fixed right-0 top-0 flex h-16 items-center justify-end pr-8">
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            type="button"
            ref={notificationButtonRef}
            aria-label="알림"
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-200 ${
              isNotificationModalOpen
                ? "bg-indigo-50 text-indigo-600"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            }`}
            onClick={toggleNotificationModal}
          >
            <LuBell size={20} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 font-bold text-[10px] text-white ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {isNotificationModalOpen && (
            <div ref={notificationModalRef}>
              <NotificationModal />
            </div>
          )}
        </div>
        <div className="relative">
          <button
            type="button"
            ref={userButtonRef}
            aria-label="내 정보"
            className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 transition-all duration-200 ${
              isUserModalOpen
                ? "ring-indigo-400"
                : "ring-transparent hover:ring-gray-200"
            }`}
            onClick={toggleUserModal}
          >
            {userInfo?.imageUrl && !avatarError ? (
              <img
                src={userInfo.imageUrl}
                alt="내 프로필"
                className="h-full w-full object-cover"
                onError={() => setAvatarError(true)}
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-100 to-blue-100 text-indigo-600">
                <LuUser size={19} />
              </span>
            )}
          </button>
          {isUserModalOpen && (
            <div ref={userModalRef}>
              <UserModal />
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
