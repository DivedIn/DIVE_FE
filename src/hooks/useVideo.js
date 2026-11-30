import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getAllVideos,
  getMyVideos,
  getVideoById,
  getPresignedUrl,
  uploadToS3,
  completeUpload,
  updateVideoVisibility,
  deleteVideo,
} from "@apis/video";

// 영상 응답이 { video: {...}, ... } 로 한 번 더 감싸져 오는 경우를 평평하게 만든다.
const flattenVideo = (item) =>
  item.video && typeof item.video === "object" ? { ...item.video, ...item } : item;

// 커서 페이지들을 하나의 배열로 합친다.
const toVideoList = (data) =>
  (data?.pages ?? []).flatMap((page) => page?.items ?? []).map(flattenVideo);

const infiniteVideoOptions = {
  initialPageParam: null,
  getNextPageParam: (lastPage) =>
    lastPage?.hasNext ? lastPage.nextCursor : undefined,
};

// 정렬은 서버가 지원하지 않아 지금까지 불러온 영상 안에서만 적용된다.
// 서버는 최신순(id 내림차순)으로 내려주므로 0(최신순)은 전체 기준으로도 정확하다.
const sortVideos = (videos, sortOrder) =>
  [...videos].sort((a, b) => {
    switch (sortOrder) {
      case 0:
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 1:
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 2:
        return (b.viewCount || b.views || 0) - (a.viewCount || a.views || 0);
      default:
        return 0;
    }
  });

export const useGetAllVideos = (sortOrder) => {
  return useInfiniteQuery({
    queryKey: ["videos", "all"],
    queryFn: ({ pageParam }) => getAllVideos({ cursor: pageParam }),
    ...infiniteVideoOptions,
    select: (data) => sortVideos(toVideoList(data), sortOrder),
  });
};

export const useGetMyVideos = () => {
  return useInfiniteQuery({
    queryKey: ["videos", "my"],
    queryFn: ({ pageParam }) => getMyVideos({ cursor: pageParam }),
    ...infiniteVideoOptions,
    select: toVideoList,
  });
};

export const useGetVideo = (videoId) => {
  return useQuery({
    queryKey: ["video", videoId],
    queryFn: () => {
      if (!videoId) {
        console.error("Attempted to fetch video with undefined ID");
        return Promise.reject(new Error("Video ID is required"));
      }
      return getVideoById(videoId);
    },
    onSuccess: (data) => {
      console.log("Video detail data received:", data);
      if (data && data.video && typeof data.video === "object") {
        console.log("Nested video object structure:", data.video);
      }
    },
    onError: (error) => {
      console.error("Error fetching video:", error);
    },
    enabled: !!videoId,
  });
};

export const useUploadVideo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ questionId, isOpen, videoBlob }) => {
      try {
        const presignedUrlResponse = await getPresignedUrl(questionId);

        const { presignedUrl, videoKey } = presignedUrlResponse;

        const videoFile = new File([videoBlob], videoKey, {
          type: "video/webm",
        });

        await uploadToS3(presignedUrl, videoFile);
        return await completeUpload(questionId, videoKey, isOpen);
      } catch (error) {
        console.error("업로드 오류:", error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });
};

export const useUpdateVideoVisibility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ videoId, isOpen }) => {
      if (!videoId) {
        throw new Error("Video ID is required");
      }
      return updateVideoVisibility(videoId, isOpen);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
      queryClient.invalidateQueries({ queryKey: ["video"] });
    },
  });
};

export const useDeleteVideo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteVideo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });
};
