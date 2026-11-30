import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";

/**
 * 랜딩 히어로 그래픽.
 * 이미지 파일 없이 DIVE 사용 흐름(질문 세트 → 면접 녹화 → AI 피드백)을 카드 3장으로 보여준다.
 * 녹화 화면 속 캐릭터는 후드티를 입은 개발자로, 면접 질문에 답하는 모습이다.
 */

// 애니메이션 정의. 움직임 줄이기 설정을 켠 사용자에게는 모두 끈다.
const HERO_STYLES = `
@keyframes dive-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes dive-blink { 0%,92%,100% { transform: scaleY(1) } 95% { transform: scaleY(0.1) } }
@keyframes dive-talk { 0%,100% { transform: scaleY(0.4) } 50% { transform: scaleY(1) } }
@keyframes dive-wave { 0%,100% { transform: scaleY(0.35) } 50% { transform: scaleY(1) } }
@keyframes dive-fill { from { width: 0 } to { width: 82% } }
@keyframes dive-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.25 } }
.dive-float-a { animation: dive-float 6s ease-in-out infinite; }
.dive-float-b { animation: dive-float 7s ease-in-out infinite 0.8s; }
.dive-float-c { animation: dive-float 5.5s ease-in-out infinite 1.6s; }
.dive-blink { animation: dive-blink 4s infinite; transform-box: fill-box; transform-origin: center; }
.dive-talk { animation: dive-talk 0.45s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.dive-wave { animation: dive-wave 0.9s ease-in-out infinite; transform-origin: bottom; }
.dive-fill { animation: dive-fill 1.6s ease-out 0.6s both; }
.dive-pulse { animation: dive-pulse 1.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .dive-float-a, .dive-float-b, .dive-float-c, .dive-blink, .dive-talk, .dive-wave, .dive-pulse { animation: none; }
  .dive-fill { animation: none; width: 82%; }
}
`;

const WAVE_DELAYS = [0, 0.15, 0.3, 0.1, 0.25, 0.05, 0.2];

function DiverCharacter() {
  return (
    <svg
      viewBox="0 0 200 170"
      className="h-full w-full"
      role="img"
      aria-label="면접에 답하는 DIVE 캐릭터"
    >
      {/* 후드티 몸통 */}
      <path
        d="M38 170 C40 132 64 116 100 116 C136 116 160 132 162 170 Z"
        fill="#6366F1"
      />
      <path
        d="M74 120 C80 134 120 134 126 120"
        fill="none"
        stroke="#4F46E5"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* 후드 끈 */}
      <line
        x1="90"
        y1="130"
        x2="88"
        y2="152"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="110"
        y1="130"
        x2="112"
        y2="152"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* 목 */}
      <rect x="90" y="100" width="20" height="20" rx="8" fill="#F6C7A8" />
      {/* 얼굴 */}
      <circle cx="100" cy="74" r="42" fill="#FFD9C2" />
      {/* 귀 */}
      <circle cx="58" cy="78" r="8" fill="#FFD0B5" />
      <circle cx="142" cy="78" r="8" fill="#FFD0B5" />
      {/* 머리카락 */}
      <path
        d="M58 70 C54 36 80 24 102 26 C128 28 148 42 142 72 C134 58 120 50 104 52 C88 50 70 56 58 70 Z"
        fill="#2B2D42"
      />
      {/* 눈 (깜빡임) */}
      <ellipse
        className="dive-blink"
        cx="84"
        cy="80"
        rx="5"
        ry="6.5"
        fill="#1D1D1F"
      />
      <ellipse
        className="dive-blink"
        cx="116"
        cy="80"
        rx="5"
        ry="6.5"
        fill="#1D1D1F"
      />
      <circle cx="86" cy="78" r="1.6" fill="#fff" />
      <circle cx="118" cy="78" r="1.6" fill="#fff" />
      {/* 볼 */}
      <circle cx="74" cy="92" r="6" fill="#FB7185" opacity="0.35" />
      <circle cx="126" cy="92" r="6" fill="#FB7185" opacity="0.35" />
      {/* 입 (말하는 중) */}
      <rect
        className="dive-talk"
        x="93"
        y="94"
        width="14"
        height="9"
        rx="4.5"
        fill="#BE123C"
      />
    </svg>
  );
}

function RecordingCard() {
  const [seconds, setSeconds] = useState(134); // 02:14부터 시작

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="rounded-3xl bg-white/80 p-4 shadow-2xl ring-1 ring-white/70 backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2 font-medium text-sm text-gray-700">
          <span className="dive-pulse h-2.5 w-2.5 rounded-full bg-red-500" />
          REC {mm}:{ss}
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-xs text-indigo-600">
          면접 연습 중
        </span>
      </div>

      <div className="relative aspect-video overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-100 via-sky-50 to-blue-100">
        <div className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-[70%]">
          <DiverCharacter />
        </div>
        {/* 음성 파형 */}
        <div className="absolute bottom-3 left-3 flex h-8 items-end gap-1 rounded-lg bg-white/70 px-2 py-1.5 backdrop-blur">
          {WAVE_DELAYS.map((delay, i) => (
            <span
              key={i}
              className="dive-wave block h-full w-1 rounded-full bg-indigo-500"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 px-1">
        <span className="mt-0.5 shrink-0 rounded-md bg-green-50 px-2 py-0.5 font-medium text-xs text-green-700">
          Backend
        </span>
        <p className="font-bold text-sm text-gray-800">
          Q. Tomcat은 어떤 역할을 하는 서버인가요?
        </p>
      </div>
    </div>
  );
}

function QuestionSetCard() {
  const chips = [
    { label: "Backend", cls: "bg-green-50 text-green-700" },
    { label: "CS", cls: "bg-amber-50 text-amber-700" },
    { label: "Frontend", cls: "bg-sky-50 text-sky-700" },
    { label: "DevOps", cls: "bg-rose-50 text-rose-700" },
  ];
  return (
    <div className="rounded-2xl bg-white/85 p-4 shadow-xl ring-1 ring-white/70 backdrop-blur-md">
      <p className="mb-2 font-bold text-xs text-gray-500">질문 세트</p>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip.label}
            className={`rounded-full px-2.5 py-1 font-medium text-xs ${chip.cls}`}
          >
            {chip.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function FeedbackCard() {
  const items = [
    { text: "핵심 개념을 정확히 설명했어요", ok: true },
    { text: "예시가 구체적이에요", ok: true },
    { text: "결론을 먼저 말해 보세요", ok: false },
  ];
  return (
    <div className="rounded-2xl bg-white/90 p-4 shadow-2xl ring-1 ring-white/70 backdrop-blur-md">
      <div className="mb-3 flex items-center gap-1.5 font-bold text-sm text-indigo-600">
        <HiSparkles size={16} />
        AI 피드백
      </div>
      <ul className="mb-4 space-y-2">
        {items.map((item) => (
          <li
            key={item.text}
            className="flex items-center gap-2 text-xs text-gray-700"
          >
            {item.ok ? (
              <FaCheckCircle className="shrink-0 text-indigo-500" size={13} />
            ) : (
              <span className="flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full bg-amber-400 font-bold text-[9px] text-white">
                !
              </span>
            )}
            {item.text}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
          <div className="dive-fill h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500" />
        </div>
        <span className="font-bold text-sm text-gray-800">82점</span>
      </div>
    </div>
  );
}

export default function LandingHero({ className = "" }) {
  return (
    // 바깥 div는 배치(absolute 등)를 받고, 안쪽 div가 카드들의 기준점(relative)이 된다.
    // 한 요소에 absolute와 relative를 같이 주면 Tailwind에서 relative가 이겨 배치가 깨진다.
    <div className={className}>
      <div className="relative">
        <style>{HERO_STYLES}</style>

        {/* 배경 빛 번짐 */}
        <div className="pointer-events-none absolute -left-10 top-6 h-64 w-64 rounded-full bg-indigo-300/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-6 bottom-0 h-72 w-72 rounded-full bg-blue-300/40 blur-3xl" />

        {/* ① 메인 녹화 카드 */}
        <div className="relative z-10 mx-auto w-[78%] -rotate-2">
          <div className="dive-float-a">
            <RecordingCard />
          </div>
        </div>

        {/* ② 질문 세트 칩 */}
        <div className="absolute -left-2 bottom-[6%] z-20 w-[38%] rotate-3">
          <div className="dive-float-b">
            <QuestionSetCard />
          </div>
        </div>

        {/* ③ AI 피드백 */}
        <div className="absolute -bottom-[8%] right-0 z-30 w-[46%] rotate-2">
          <div className="dive-float-c">
            <FeedbackCard />
          </div>
        </div>
      </div>
    </div>
  );
}
