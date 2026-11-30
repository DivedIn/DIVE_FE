import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LuUser,
  LuMail,
  LuVideo,
  LuLayers,
  LuFileText,
  LuSparkles,
  LuChevronRight,
} from "react-icons/lu";
import useAuthStore from "@store/authStore";

// username이 "KAKAO_123" / "NAVER_abc" 형태면 소셜 가입, 아니면 아이디 가입
function getLoginMethod(username = "") {
  if (username.startsWith("KAKAO_")) {
    return { label: "카카오 로그인", cls: "bg-[#FEE500] text-black/80" };
  }
  if (username.startsWith("NAVER_")) {
    return { label: "네이버 로그인", cls: "bg-[#03C75A] text-white" };
  }
  return { label: "아이디 로그인", cls: "bg-gray-100 text-gray-600" };
}

const SHORTCUTS = [
  {
    to: "/myPage/video",
    icon: LuVideo,
    title: "내 영상",
    desc: "녹화한 면접 영상과 AI 피드백을 다시 봐요",
    tone: "bg-indigo-50 text-indigo-600",
  },
  {
    to: "/myPage/questionSet",
    icon: LuLayers,
    title: "내 면접 세트",
    desc: "직접 만든 질문 세트를 관리해요",
    tone: "bg-sky-50 text-sky-600",
  },
  {
    to: "/myPage/resume",
    icon: LuFileText,
    title: "내 이력서 관리",
    desc: "이력서를 등록하고 관리해요",
    tone: "bg-emerald-50 text-emerald-600",
  },
];

function Avatar({ src }) {
  const [error, setError] = useState(false);
  if (src && !error) {
    return (
      <img
        src={src}
        alt="프로필 이미지"
        className="h-28 w-28 rounded-full object-cover ring-4 ring-white"
        onError={() => setError(true)}
      />
    );
  }
  return (
    <span className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 text-indigo-500 ring-4 ring-white">
      <LuUser size={44} />
    </span>
  );
}

export default function MyPage() {
  const userInfo = useAuthStore((state) => state.userInfo);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated || !userInfo) {
    return (
      <div className="p-4">
        <div className="h-44 animate-pulse rounded-3xl bg-gray-100" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  const method = getLoginMethod(userInfo.username);

  return (
    <div className="p-4">
      <h2 className="mb-6 font-bold text-2xl">마이페이지</h2>

      {/* 프로필 카드 */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-gray-100">
        <div className="h-28 bg-gradient-to-r from-indigo-500 via-indigo-400 to-blue-400" />
        <div className="flex flex-col items-center gap-4 px-8 pb-8 sm:flex-row sm:items-end">
          <div className="-mt-14 shrink-0">
            <Avatar src={userInfo.imageUrl} />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h3 className="font-bold text-2xl text-gray-900">
                {userInfo.nickname}
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 font-bold text-xs ${method.cls}`}
              >
                {method.label}
              </span>
            </div>
            {userInfo.email && (
              <p className="mt-1 flex items-center justify-center gap-1.5 font-medium text-sm text-gray-500 sm:justify-start">
                <LuMail size={15} />
                {userInfo.email}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-gray-50 px-4 py-3">
            <span className="font-medium text-xs text-gray-500">현재 플랜</span>
            <span className="rounded-md bg-white px-2 py-0.5 font-bold text-sm text-gray-800 ring-1 ring-gray-200">
              일반
            </span>
          </div>
        </div>
      </div>

      {/* 바로가기 */}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {SHORTCUTS.map(({ to, icon: Icon, title, desc, tone }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 transition-shadow duration-200 hover:shadow-md"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
            >
              <Icon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-gray-900">{title}</p>
              <p className="mt-0.5 truncate text-xs text-gray-500">{desc}</p>
            </div>
            <LuChevronRight
              size={18}
              className="shrink-0 text-gray-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gray-500"
            />
          </Link>
        ))}
      </div>

      {/* Pro 안내 */}
      <Link
        to="/myPage/plan"
        className="mt-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 p-6 text-white shadow-lg transition-opacity duration-200 hover:opacity-95"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
          <LuSparkles size={22} />
        </span>
        <div className="flex-1">
          <p className="font-bold text-lg">Pro로 더 깊게 준비해 보세요</p>
          <p className="mt-0.5 text-sm text-indigo-100">
            등록한 이력서로 맞춤 질문을 받고, 그 내용을 기억한 피드백까지 받아볼
            수 있어요.
          </p>
        </div>
        <LuChevronRight size={22} className="shrink-0" />
      </Link>
    </div>
  );
}
