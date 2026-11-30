import { LuPanelLeftOpen } from "react-icons/lu";
import Navbar from "@components/Navbar";
import UserNavbar from "@components/UserNavbar";
import useNavbarStore from "@store/navbarStore";

export default function PublicLayout({ children }) {
  const isSidebarOpen = useNavbarStore((state) => state.isSidebarOpen);
  const openSidebar = useNavbarStore((state) => state.openSidebar);

  return (
    <div className="flex min-h-screen">
      {/* 사이드바: 닫히면 왼쪽 밖으로 밀어서 숨긴다 */}
      <div
        className={`fixed left-0 top-0 z-40 w-60 transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Navbar />
      </div>

      {/* 사이드바가 닫혔을 때만 보이는 열기 버튼 */}
      {!isSidebarOpen && (
        <button
          type="button"
          onClick={openSidebar}
          aria-label="사이드바 열기"
          title="사이드바 열기"
          className="fixed left-4 top-4 z-50 rounded-lg p-2 text-gray-600 transition-colors duration-200 hover:bg-gray-200 hover:text-gray-800"
        >
          <LuPanelLeftOpen size={22} />
        </button>
      )}

      <div
        className={`fixed right-0 top-0 z-40 transition-all duration-300 ${
          isSidebarOpen ? "left-60" : "left-0"
        }`}
      >
        <UserNavbar />
      </div>
      <div
        className={`mt-12 flex-1 transition-all duration-300 ${
          isSidebarOpen ? "ml-60" : "ml-0 pl-12"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
