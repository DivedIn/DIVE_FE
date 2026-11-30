import { useState, useEffect, useRef } from "react";
import { FaBell, FaUser } from "react-icons/fa";
import UserModal from "@components/UserModal";
import NotificationModal from "@components/NotificationModal";
import { useNotification } from "@hooks/useNotification";

export default function UserNavbar() {
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const { unreadCount, markAllAsRead } = useNotification();

  const userButtonRef = useRef(null);
  const notificationButtonRef = useRef(null);
  const userModalRef = useRef(null);
  const notificationModalRef = useRef(null);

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
    <nav className="fixed right-0 top-0 flex h-16 items-center justify-end pr-10">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <button
            ref={notificationButtonRef}
            className="relative rounded-full p-3 text-gray-600 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-800"
            onClick={toggleNotificationModal}
          >
            <FaBell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 font-bold text-xs text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {isNotificationModalOpen && (
            <div ref={notificationModalRef}>
              <NotificationModal onClick={(e) => e.stopPropagation()} />
            </div>
          )}
        </div>
        <div className="relative">
          <button
            ref={userButtonRef}
            className="flex items-center space-x-2 rounded-full p-3 text-gray-600 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-800"
            onClick={toggleUserModal}
          >
            <FaUser size={20} />
          </button>
          {isUserModalOpen && (
            <div ref={userModalRef}>
              <UserModal onClick={(e) => e.stopPropagation()} />
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
