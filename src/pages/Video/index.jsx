import { useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { useGetAllVideos } from "@hooks/useVideo";
import useInfiniteScroll from "@hooks/useInfiniteScroll";
import QueryError from "@components/QueryError";
import useSortStore from "@store/sortStore";
import { getCategoryStyle } from "@utils/categoryStyles";
import Video from "@components/Video";
import SortButton from "@components/SortButton";

export default function VideoPage() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");
  const videoSortOrder = useSortStore((state) => state.videoSortOrder);
  const {
    data: videos = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    isFetchNextPageError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useGetAllVideos(videoSortOrder);
  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  useEffect(() => {
    if (videos.length > 0) {
      console.log("Videos data:", videos);
      if (videos[0]) {
        console.log(
          "First video structure:",
          JSON.stringify(videos[0], null, 2),
        );
      }
    }
  }, [videos]);

  const filteredVideos = videos.filter((video) => {
    if (!category || category === "ALL") return true;
    return video.category === category;
  });

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex h-[50vh] items-center justify-center">
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="font-bold text-2xl">공개된 면접 영상</h2>
          {category && category !== "ALL" && (
            <span
              className={`rounded-md px-2 py-1 font-medium text-sm ${getCategoryStyle(
                category,
              )}`}
            >
              {category}
            </span>
          )}
          <SortButton type="video" />
        </div>
      </div>
      {isError && videos.length === 0 ? (
        <QueryError
          title="영상 목록을 불러오지 못했어요"
          error={error}
          onRetry={refetch}
          isRetrying={isRefetching}
        />
      ) : filteredVideos.length === 0 ? (
        <div className="flex h-[50vh] items-center justify-center text-gray-500">
          등록된 영상이 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredVideos.map((video) => {
            const videoData = video.video ? video.video : video;
            const videoId = videoData.videoId;

            if (!videoId) {
              console.warn("Missing videoId in video data:", videoData);
            }

            return (
              <Video
                key={videoId || `video-${Math.random()}`}
                videoId={videoId}
                nickname={videoData.nickname}
                imageUrl={videoData.imageUrl}
                thumbnail={videoData.thumbnail}
                question={videoData.question}
                views={videoData.views || 0}
                createdAt={videoData.createdAt}
                isMyVideo={false}
                {...videoData}
              />
            );
          })}
        </div>
      )}
      {/* 다음 페이지만 실패한 경우: 이미 보인 목록은 두고 아래에 다시 시도 버튼 */}
      {isFetchNextPageError && (
        <QueryError
          compact
          title="영상을 더 불러오지 못했어요"
          onRetry={() => fetchNextPage()}
          isRetrying={isFetchingNextPage}
        />
      )}
      <div ref={sentinelRef} className="h-1" />
      {isFetchingNextPage && (
        <div className="py-6 text-center text-gray-500">불러오는 중...</div>
      )}
    </div>
  );
}
