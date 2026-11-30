import { LuCloudOff, LuRotateCw } from "react-icons/lu";

/**
 * 데이터를 불러오지 못했을 때 보여주는 화면.
 * 서버 에러를 "데이터 없음"과 구분해서 보여주고, 다시 시도할 수 있게 한다.
 */
export default function QueryError({
  title = "목록을 불러오지 못했어요",
  error,
  onRetry,
  isRetrying = false,
  compact = false,
}) {
  // 백엔드 ApiResponse의 에러 메시지가 있으면 보여준다.
  const serverMessage = error?.response?.data?.error?.message;
  const status = error?.response?.status;
  const detail =
    serverMessage ||
    (status
      ? `서버에서 오류가 발생했어요. (${status})`
      : "네트워크 연결을 확인해 주세요.");

  if (compact) {
    return (
      <div className="flex items-center justify-center gap-3 py-6 text-sm text-gray-500">
        <span>{title}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
          >
            <LuRotateCw
              size={14}
              className={isRetrying ? "animate-spin" : ""}
            />
            다시 시도
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-400">
        <LuCloudOff size={26} />
      </span>
      <div>
        <p className="font-bold text-gray-800">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{detail}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-2 flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 font-medium text-sm text-white transition-colors duration-200 hover:bg-indigo-600 disabled:opacity-60"
        >
          <LuRotateCw size={15} className={isRetrying ? "animate-spin" : ""} />
          {isRetrying ? "불러오는 중..." : "다시 시도"}
        </button>
      )}
    </div>
  );
}
