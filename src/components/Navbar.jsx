import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  LuPanelLeftClose,
  LuMic,
  LuVideo,
  LuLayers,
  LuFileText,
  LuSparkles,
} from "react-icons/lu";
import MenuItem from "./MenuItem";
import useNavbarStore from "@store/navbarStore";

const INTERVIEW_VIDEOS = [
  "ALL",
  "Frontend",
  "Backend",
  "Android",
  "iOS",
  "DevOps",
];
const QUESTION_SETS = [
  "ALL",
  "Frontend",
  "Backend",
  "Android",
  "iOS",
  "DevOps",
  "CS",
];

function NavLink({ to, icon: Icon, label, isActive, onClick, badge }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`my-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-[15px] transition-colors duration-200 ${
        isActive
          ? "bg-indigo-50 text-indigo-600"
          : "text-gray-700 hover:bg-gray-100"
      }`}
    >
      <Icon size={19} className="shrink-0" />
      <span className="flex-1">{label}</span>
      {badge}
    </Link>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { openMenuItem, setOpenMenuItem, closeSidebar } = useNavbarStore();

  // 하위 메뉴 선택 표시는 URL의 category 기준 (없으면 "ALL")
  const category = searchParams.get("category") || "ALL";
  const isVideos = pathname === "/videos";
  const isQuestionSets = pathname === "/questionSets";

  const handleMenuClick = (index, path) => {
    setOpenMenuItem(openMenuItem === index ? null : index);
    navigate(path);
  };

  const goCategory = (base, list) => (index) => {
    const item = list[index];
    navigate(item === "ALL" ? base : `${base}?category=${item}`);
  };

  const handleLinkClick = () => setOpenMenuItem(null);

  return (
    <nav className="fixed left-0 top-0 flex h-full w-56 flex-col border-r border-gray-100 bg-white">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Link
          to="/videos"
          className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text font-bold text-2xl text-transparent"
        >
          DIVE
        </Link>
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="사이드바 닫기"
          title="사이드바 닫기"
          className="rounded-lg p-1.5 text-gray-400 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-700"
        >
          <LuPanelLeftClose size={20} />
        </button>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto px-3">
        <p className="mb-1 mt-2 px-3 font-bold text-[11px] uppercase tracking-wider text-gray-400">
          연습
        </p>
        <NavLink
          to="/practice"
          icon={LuMic}
          label="면접 연습하기"
          isActive={["/practice", "/setting", "/interview"].includes(pathname)}
          onClick={handleLinkClick}
        />
        <MenuItem
          title="면접 영상 보기"
          icon={LuVideo}
          items={INTERVIEW_VIDEOS}
          isOpen={openMenuItem === 0}
          isActive={isVideos || pathname.startsWith("/videos/")}
          activeItem={isVideos ? category : null}
          onClick={() => handleMenuClick(0, "/videos")}
          onItemClick={goCategory("/videos", INTERVIEW_VIDEOS)}
        />
        <MenuItem
          title="면접 세트 보기"
          icon={LuLayers}
          items={QUESTION_SETS}
          isOpen={openMenuItem === 1}
          isActive={isQuestionSets || pathname.startsWith("/questionSets/")}
          activeItem={isQuestionSets ? category : null}
          onClick={() => handleMenuClick(1, "/questionSets")}
          onItemClick={goCategory("/questionSets", QUESTION_SETS)}
        />

        <p className="mb-1 mt-5 px-3 font-bold text-[11px] uppercase tracking-wider text-gray-400">
          내 준비
        </p>
        <NavLink
          to="/myPage/resume"
          icon={LuFileText}
          label="내 이력서 관리"
          isActive={pathname === "/myPage/resume"}
          onClick={handleLinkClick}
        />
        <NavLink
          to="/myPage/plan"
          icon={LuSparkles}
          label="플랜 업그레이드"
          isActive={pathname === "/myPage/plan"}
          onClick={handleLinkClick}
          badge={
            <span className="rounded-md bg-gradient-to-r from-indigo-600 to-blue-500 px-1.5 py-0.5 font-bold text-[10px] text-white">
              PRO
            </span>
          }
        />
      </div>
    </nav>
  );
}
