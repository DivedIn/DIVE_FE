import { Link, useNavigate } from "react-router-dom";
import {
  LuUser,
  LuVideo,
  LuLayers,
  LuFileText,
  LuSparkles,
  LuLogOut,
} from "react-icons/lu";
import useAuthStore from "@store/authStore";
import useNavbarStore from "@store/navbarStore";
import { useUser } from "@hooks/useUser";

const MENU = [
  { to: "/myPage", label: "내 정보", icon: LuUser },
  { to: "/myPage/video", label: "내 영상", icon: LuVideo },
  { to: "/myPage/questionSet", label: "내 면접 세트", icon: LuLayers },
  { to: "/myPage/resume", label: "내 이력서 관리", icon: LuFileText },
];

export default function UserModal() {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.logout);
  const userInfo = useAuthStore((state) => state.userInfo);
  const resetOpenMenuItem = useNavbarStore((state) => state.resetOpenMenuItem);
  const { logout } = useUser();

  const handleLogout = async () => {
    try {
      await logout();
      clearAuth();
      resetOpenMenuItem();
      navigate("/");
    } catch (error) {
      console.error("로그아웃 실패:", error);
    }
  };

  const itemClass =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-100";

  return (
    <div className="absolute right-0 z-10 mt-2 w-64 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-gray-100">
      {/* 프로필 요약 */}
      <div className="flex items-center gap-3 border-b border-gray-100 bg-gradient-to-br from-indigo-50 to-blue-50 px-4 py-4">
        {userInfo?.imageUrl ? (
          <img
            src={userInfo.imageUrl}
            alt="내 프로필"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
          />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-indigo-500 ring-2 ring-white">
            <LuUser size={18} />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-bold text-sm text-gray-900">
            {userInfo?.nickname || "DIVE 사용자"}
          </p>
          {userInfo?.email && (
            <p className="truncate text-xs text-gray-500">{userInfo.email}</p>
          )}
        </div>
      </div>

      <div className="p-2">
        {MENU.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={itemClass}
            onClick={resetOpenMenuItem}
          >
            <Icon size={17} className="text-gray-400" />
            {label}
          </Link>
        ))}

        <Link
          to="/myPage/plan"
          className="mt-1 flex w-full items-center gap-3 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 px-3 py-2 font-medium text-sm text-white shadow-sm transition-opacity duration-150 hover:opacity-90"
          onClick={resetOpenMenuItem}
        >
          <LuSparkles size={17} />
          플랜 업그레이드
          <span className="ml-auto rounded bg-white/20 px-1.5 py-0.5 font-bold text-[10px]">
            PRO
          </span>
        </Link>
      </div>

      <div className="border-t border-gray-100 p-2">
        <button
          type="button"
          className={`${itemClass} text-rose-600 hover:bg-rose-50`}
          onClick={handleLogout}
        >
          <LuLogOut size={17} />
          로그아웃
        </button>
      </div>
    </div>
  );
}
