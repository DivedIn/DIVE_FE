import QuestionSet from "@components/QuestionSet";
import SortButton from "@components/SortButton";
import { useGetQuestionSets } from "@hooks/useQuestionSet";
import useSortStore from "@store/sortStore";
import { useSearchParams } from "react-router-dom";
import { getCategoryStyle } from "@utils/categoryStyles";
import QueryError from "@components/QueryError";

export default function QuestionSetPage() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const questionSetSortOrder = useSortStore(
    (state) => state.questionSetSortOrder,
  );
  // 응답이 없거나 실패해도 .filter에서 화면이 깨지지 않도록 빈 배열을 기본값으로 둔다.
  const {
    data: questionSets = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useGetQuestionSets(questionSetSortOrder);

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex h-[50vh] items-center justify-center">
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  const filteredQuestionSets = questionSets.filter((set) => {
    if (!category || category === "ALL") return true;
    return set.category === category;
  });

  return (
    <div className="p-4">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="font-bold text-2xl">공개된 면접 세트</h2>
          {category && category !== "ALL" && (
            <span
              className={`rounded-md px-2 py-1 font-medium text-sm ${getCategoryStyle(category)}`}
            >
              {category}
            </span>
          )}
          <SortButton />
        </div>
      </div>
      {isError ? (
        <QueryError
          title="면접 세트를 불러오지 못했어요"
          error={error}
          onRetry={refetch}
          isRetrying={isRefetching}
        />
      ) : filteredQuestionSets.length === 0 ? (
        <div className="flex h-[50vh] items-center justify-center text-gray-500">
          등록된 면접 세트가 없습니다.
        </div>
      ) : (
        <div className="flex flex-wrap justify-start gap-3">
          {filteredQuestionSets.map((questionSet) => (
            <QuestionSet key={questionSet.id} {...questionSet} />
          ))}
        </div>
      )}
    </div>
  );
}
