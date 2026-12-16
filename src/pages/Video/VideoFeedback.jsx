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
      list = { type: "list", kind: label.kind, items: [], examples: {} };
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
    const example = (item ? item[1] : line).match(/^이렇게 말해 보세요\s*:?\s*(.*)$/);
    if (example && list?.items.length) {
      list.examples[list.items.length - 1] = example[1].replace(/^"|"$/g, "");
      continue;
    }
    if (item) {
      if (!list) {
        list = { type: "list", kind: "plain", items: [], examples: {} };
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

// 섹션 제목으로 목록 아이콘 종류를 정한다.
function sectionKind(title) {
  if (!title) return "plain";
  if (/잘한 점|강점/.test(title)) return "strength";
  if (/보완|개선/.test(title)) return "improve";
  if (/수정|틀린/.test(title)) return "wrong";
  return "plain";
}

function ItemIcon({ kind }) {
  if (kind === "strength") {
    return <FaCheckCircle className="mt-1 shrink-0 text-indigo-500" size={14} />;
  }
  if (kind === "improve" || kind === "wrong") {
    const color = kind === "improve" ? "bg-amber-400" : "bg-rose-500";
    return (
      <span
        className={`mt-1 flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full font-bold text-[10px] text-white ${color}`}
      >
        {kind === "improve" ? "!" : "✕"}
      </span>
    );
  }
  return <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />;
}

// "틀린 내용: A → 바로잡기: B" 는 두 줄로 나눠 보여 준다.
function ItemText({ text }) {
  const m = text.match(/^틀린 내용\s*:\s*(.*?)\s*→\s*바로잡기\s*:\s*(.*)$/);
  if (!m) return <span>{renderInline(text)}</span>;
  return (
    <span className="space-y-1">
      <span className="block text-gray-500 line-through decoration-rose-300">
        {renderInline(m[1])}
      </span>
      <span className="block font-medium text-gray-900">{renderInline(m[2])}</span>
    </span>
  );
}

function FeedbackList({ block, kind }) {
  const k = block.kind !== "plain" ? block.kind : kind;
  return (
    <ul className="mt-2 space-y-3 first:mt-0">
      {block.items.map((item, i) => (
        <li key={i} className="text-sm leading-relaxed text-gray-700">
          <div className="flex items-start gap-2">
            <ItemIcon kind={k} />
            <ItemText text={item} />
          </div>
          {block.examples?.[i] && (
            <p className="mt-2 ml-6 rounded-lg bg-indigo-50 px-3 py-2 text-[13px] text-indigo-900">
              <span className="mr-1 font-bold text-indigo-600">이렇게 말해 보세요</span>
              {renderInline(block.examples[i])}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function Section({ section }) {
  const kind = sectionKind(section.title);
  const isOneLine = section.title && /한 줄 평가/.test(section.title);
  const isModel = section.title && /모범 답변/.test(section.title);

  return (
    <section className="py-5 first:pt-0 last:pb-0">
      {section.title && (
        <h4 className="mb-3 font-bold text-[15px] text-gray-900">{section.title}</h4>
      )}
      {section.blocks.map((block, j) =>
        block.type === "list" ? (
          <FeedbackList key={j} block={block} kind={kind} />
        ) : (
          <p
            key={j}
            className={
              isOneLine
                ? "mt-2 font-medium text-base leading-relaxed text-gray-900 first:mt-0"
                : isModel
                  ? "mt-2 rounded-xl bg-gray-50 px-4 py-3 text-sm leading-7 text-gray-700 first:mt-0"
                  : "mt-2 text-sm leading-relaxed text-gray-700 first:mt-0"
            }
          >
            {renderInline(block.text)}
          </p>
        ),
      )}
    </section>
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
    <div className="my-6 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-indigo-100">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-md">
          <HiSparkles size={18} />
        </span>
        <div>
          <h3 className="font-bold text-lg text-gray-900">AI 피드백</h3>
          <p className="text-xs text-gray-500">답변 내용과 전달력을 분석했어요</p>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {sections.map((section, i) => (
          <Section key={i} section={section} />
        ))}
        {summary && (
          <Section section={{ title: "종합 평가", blocks: [{ type: "text", text: summary }] }} />
        )}
      </div>
    </div>
  );
};

export default VideoFeedback;
