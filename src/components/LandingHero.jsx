import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";
import InterviewImage from "@assets/images/interview.png";

/**
 * 랜딩 히어로 그래픽.
 * 이미지 파일 없이 DIVE 사용 흐름(질문 세트 → 면접 녹화 → AI 피드백)을 카드 3장으로 보여준다.
 * 녹화 화면 속에는 기존 랜딩 일러스트(면접 장면)를 넣는다.
 */

// 애니메이션 정의. 움직임 줄이기 설정을 켠 사용자에게는 모두 끈다.
const HERO_STYLES = `
@keyframes dive-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes dive-wave { 0%,100% { transform: scaleY(0.35) } 50% { transform: scaleY(1) } }
@keyframes dive-fill { from { width: 0 } to { width: 82% } }
@keyframes dive-pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.25 } }
.dive-float-a { animation: dive-float 6s ease-in-out infinite; }
.dive-float-b { animation: dive-float 7s ease-in-out infinite 0.8s; }
.dive-float-c { animation: dive-float 5.5s ease-in-out infinite 1.6s; }
.dive-wave { animation: dive-wave 0.9s ease-in-out infinite; transform-origin: bottom; }
.dive-fill { animation: dive-fill 1.6s ease-out 0.6s both; }
.dive-pulse { animation: dive-pulse 1.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .dive-float-a, .dive-float-b, .dive-float-c, .dive-wave, .dive-pulse { animation: none; }
  .dive-fill { animation: none; width: 82%; }
}
`;

const WAVE_DELAYS = [0, 0.15, 0.3, 0.1, 0.25, 0.05, 0.2];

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
        {/* 면접 장면 일러스트 (기존 랜딩 이미지) */}
        <img
          src={InterviewImage}
          alt="면접관과 지원자가 대화하는 모습"
          className="absolute bottom-0 left-[8%] h-[96%] w-auto object-contain"
        />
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

        {/* ① 메인 녹화 카드: 왼쪽에 두고, 피드백 카드가 오른쪽 가장자리만 살짝 겹치게 한다 */}
        <div className="relative z-10 w-[74%] -rotate-2">
          <div className="dive-float-a">
            <RecordingCard />
          </div>
        </div>

        {/* ② 질문 세트 칩: 녹화 카드 아래 모서리에 살짝 걸치게 (질문 문구는 가리지 않음) */}
        <div className="absolute -bottom-[30%] left-[2%] z-20 w-[36%] rotate-3">
          <div className="dive-float-b">
            <QuestionSetCard />
          </div>
        </div>

        {/* ③ AI 피드백: 녹화 화면의 비어 있는 오른쪽 영역에 겹치게 */}
        <div className="absolute right-[10%] top-[28%] z-30 w-[40%] rotate-2">
          <div className="dive-float-c">
            <FeedbackCard />
          </div>
        </div>
      </div>
    </div>
  );
}
