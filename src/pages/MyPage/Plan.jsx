import { FaCheck, FaTimes } from "react-icons/fa";

// 플랜 비교 데이터. 결제/구독 백엔드가 생기면 서버 값으로 교체한다.
const PLANS = [
  {
    id: "free",
    name: "일반",
    tag: "무료",
    price: "₩0",
    period: "/ 월",
    description: "면접 연습을 처음 시작하는 분을 위한 기본 플랜",
    features: [
      { text: "면접 영상 녹화 및 업로드", included: true },
      { text: "답변 AI 피드백", included: true },
      { text: "공개 면접 세트·영상 둘러보기", included: true },
      { text: "내 면접 세트 만들기", included: true },
      { text: "이력서 등록 및 관리", included: true },
      { text: "이력서 기반 맞춤 질문 생성", included: false },
      { text: "이력서를 기억한 면접 세트 피드백", included: false },
    ],
    isCurrent: true,
  },
  {
    id: "pro",
    name: "Pro",
    tag: "유료",
    price: "₩9,900",
    period: "/ 월",
    description: "내 이력서를 바탕으로 실전처럼 준비하고 싶은 분을 위한 플랜",
    features: [
      { text: "면접 영상 녹화 및 업로드", included: true },
      { text: "답변 AI 피드백", included: true },
      { text: "공개 면접 세트·영상 둘러보기", included: true },
      { text: "내 면접 세트 만들기", included: true },
      { text: "이력서 등록 및 관리", included: true },
      { text: "이력서 기반 맞춤 질문 생성", included: true },
      { text: "이력서를 기억한 면접 세트 피드백", included: true },
    ],
    isCurrent: false,
    isRecommended: true,
  },
];

function PlanCard({ plan }) {
  return (
    <div className="relative flex w-full max-w-sm flex-col rounded-2xl border-2 border-indigo-500 bg-white p-8 shadow-lg transition-shadow duration-300 hover:shadow-xl">
      {plan.isRecommended && (
        <span className="absolute -top-3 right-6 rounded-full bg-indigo-500 px-3 py-1 font-medium text-xs text-white">
          추천
        </span>
      )}

      <div className="mb-2 flex items-center gap-2">
        <h3 className="font-bold text-2xl">{plan.name}</h3>
        <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-sm text-indigo-600">
          {plan.tag}
        </span>
      </div>
      <p className="mb-6 text-sm text-gray-500">{plan.description}</p>

      <div className="mb-6 flex items-end gap-1">
        <span className="font-bold text-4xl">{plan.price}</span>
        <span className="mb-1 text-gray-500">{plan.period}</span>
      </div>

      <ul className="mb-8 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li
            key={feature.text}
            className={`flex items-center gap-3 text-sm ${
              feature.included ? "text-gray-800" : "text-gray-400"
            }`}
          >
            {feature.included ? (
              <FaCheck className="shrink-0 text-indigo-500" size={14} />
            ) : (
              <FaTimes className="shrink-0 text-gray-300" size={14} />
            )}
            {feature.text}
          </li>
        ))}
      </ul>

      {plan.isCurrent ? (
        <button
          type="button"
          disabled
          className="w-full cursor-default rounded-xl border border-gray-300 py-3 font-medium text-gray-500"
        >
          현재 플랜
        </button>
      ) : (
        <button
          type="button"
          // 결제 기능이 아직 없어서 안내만 한다.
          onClick={() => alert("Pro 플랜은 준비 중이에요. 곧 만나요!")}
          className="w-full rounded-xl bg-indigo-500 py-3 font-medium text-white transition-colors duration-200 hover:bg-indigo-600"
        >
          Pro로 업그레이드
        </button>
      )}
    </div>
  );
}

export default function PlanPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-4">
      <div className="mb-10">
        <h2 className="font-bold text-2xl">플랜 업그레이드</h2>
        <p className="mt-2 text-gray-500">
          이력서 등록은 누구나 할 수 있어요. Pro 플랜에서는 등록한 이력서로
          맞춤 질문을 받아보고, 그 내용을 기억한 피드백까지 받을 수 있어요.
        </p>
      </div>
      <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:items-stretch">
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
    </div>
  );
}
