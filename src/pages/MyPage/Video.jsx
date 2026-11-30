import { useGetMyVideos } from "@hooks/useVideo";
import Video from "@components/Video";
import useInfiniteScroll from "@hooks/useInfiniteScroll";
import QueryError from "@components/QueryError";

export default function MyVideo() {
  const {
    data: videos,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    isFetchNextPageError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useGetMyVideos();
  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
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
        <div>
          <h2 className="font-bold text-2xl">내 면접 영상</h2>
        </div>
      </div>
      {isError && !videos?.length ? (
        <QueryError
          title="내 영상을 불러오지 못했어요"
          error={error}
          onRetry={refetch}
          isRetrying={isRefetching}
        />
      ) : !videos || videos.length === 0 ? (
        <div className="flex h-[50vh] items-center justify-center text-gray-500">
          등록된 영상이 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((video) => (
            <Video key={video.videoId} {...video} isMyVideo={true} />
          ))}
        </div>
      )}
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
