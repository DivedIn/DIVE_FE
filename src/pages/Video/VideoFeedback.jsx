import { FaCheckCircle } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";

/**
 * AI 피드백 카드.
 * Claude가 돌려주는 마크다운(### 섹션, **강점:** / **개선점:** 라벨, - 목록, **종합 평가:**)을
 * 섹션 카드 + 강점/개선점 목록 + 종합 평가 박스로 나눠 보여준다.
 * 형식이 조금 달라도(## 제목, 번호 목록, 라벨 없는 문단) 깨지지 않게 문단으로 처리한다.
 */

// **굵게** 를 <strong>으로 바꾼다.
function renderInline(text) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-bold text-gray-900">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

const LABELS = {
  strength: { match: /^(강점|장점|잘한 점)/, title: "강점" },
  improve: { match: /^(개선점|개선할 점|보완점|아쉬운 점)/, title: "개선점" },
  summary: { match: /^(종합 평가|종합|총평)/, title: "종합 평가" },
};

// "**강점:**" 같은 라벨 줄이면 종류와 같은 줄에 붙은 나머지 문장을 돌려준다.
function parseLabel(line) {
  const m = line.match(/^\*\*(.+?)\*\*\s*:?\s*(.*)$/);
  if (!m) return null;
  const label = m[1].replace(/:$/, "").trim();
  for (const [kind, { match }] of Object.entries(LABELS)) {
    if (match.test(label)) return { kind, rest: m[2].trim() };
  }
  return null;
}

// 마크다운을 { sections: [{ title, blocks }], summary } 구조로 바꾼다.
function parseFeedback(text) {
  const sections = [];
  let section = { title: null, blocks: [] };
  let list = null; // 지금 이어서 쌓고 있는 목록 블록
  let summary = null;
  let waitingSummary = false; // "**종합 평가:**" 다음 줄에 내용이 오는 경우

  const pushSection = () => {
    if (section.title || section.blocks.length) sections.push(section);
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line === "---") {
      list = null;
      continue;
    }

    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      pushSection();
      section = { title: heading[1].replace(/\*\*/g, ""), blocks: [] };
      list = null;
      continue;
    }

    const label = parseLabel(line);
    if (label?.kind === "summary") {
      summary = label.rest || null;
      waitingSummary = !label.rest;
      list = null;
      continue;
    }
    if (label) {
      list = { type: "list", kind: label.kind, items: [] };
      if (label.rest) list.items.push(label.rest);
      section.blocks.push(list);
      continue;
    }

    if (waitingSummary) {
      summary = line;
      waitingSummary = false;
      continue;
    }

    const item = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (item) {
      if (!list) {
        list = { type: "list", kind: "plain", items: [] };
        section.blocks.push(list);
      }
      list.items.push(item[1]);
      continue;
    }

    list = null;
    section.blocks.push({ type: "text", text: line });
  }
  pushSection();
  return { sections, summary };
}

function ItemIcon({ kind }) {
  if (kind === "strength") {
    return (
      <FaCheckCircle className="mt-1 shrink-0 text-indigo-500" size={14} />
    );
  }
  if (kind === "improve") {
    return (
      <span className="mt-1 flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-amber-400 font-bold text-[10px] text-white">
        !
      </span>
    );
  }
  return (
    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
  );
}

function FeedbackList({ block }) {
  const chip =
    block.kind === "strength"
      ? "bg-indigo-50 text-indigo-600"
      : block.kind === "improve"
        ? "bg-amber-50 text-amber-700"
        : null;

  return (
    <div className="mt-4 first:mt-0">
      {chip && (
        <span
          className={`mb-2 inline-block rounded-full px-2.5 py-0.5 font-bold text-xs ${chip}`}
        >
          {LABELS[block.kind].title}
        </span>
      )}
      <ul className="space-y-2">
        {block.items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm leading-relaxed text-gray-700"
          >
            <ItemIcon kind={block.kind} />
            <span>{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const VideoFeedback = ({ feedback }) => {
  // 피드백이 없을 때 아무것도 안 보이면 실패인지 처리 중인지 알 수 없어 안내를 띄운다.
  // 처리가 끝나면 알림(SSE)을 받아 이 화면을 다시 불러온다.
  if (!feedback || !feedback.contents) {
    return (
      <div className="my-6 flex items-center gap-3 rounded-2xl bg-indigo-50/70 px-5 py-4 text-sm text-gray-600">
        <HiSparkles size={18} className="shrink-0 text-indigo-500" />
        아직 AI 피드백이 없어요. 방금 녹화한 영상이라면 분석이 끝나는 대로 여기에
        표시돼요.
      </div>
    );
  }

  const { sections, summary } = parseFeedback(feedback.contents);

  return (
    <div className="my-6 rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-6 shadow-lg ring-1 ring-indigo-100">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-md">
          <HiSparkles size={18} />
        </span>
        <div>
          <h3 className="font-bold text-lg text-gray-900">AI 피드백</h3>
          <p className="text-xs text-gray-500">
            답변 내용과 전달력을 분석했어요
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((section, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white/90 p-5 shadow-sm ring-1 ring-gray-100"
          >
            {section.title && (
              <h4 className="mb-3 font-bold text-base text-gray-900">
                {section.title}
              </h4>
            )}
            {section.blocks.map((block, j) =>
              block.type === "list" ? (
                <FeedbackList key={j} block={block} />
              ) : (
                <p
                  key={j}
                  className="mt-2 text-sm leading-relaxed text-gray-700 first:mt-0"
                >
                  {renderInline(block.text)}
                </p>
              ),
            )}
          </div>
        ))}
      </div>

      {summary && (
        <div className="mt-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 px-5 py-4 text-white shadow-md">
          <p className="mb-1 font-bold text-xs text-indigo-100">종합 평가</p>
          <p className="font-medium text-sm leading-relaxed">
            {renderInline(summary)}
          </p>
        </div>
      )}
    </div>
  );
};

export default VideoFeedback;
