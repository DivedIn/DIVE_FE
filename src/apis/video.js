import api from "./axios";

// 백엔드 목록 API는 커서 페이지네이션 응답 { items, nextCursor, hasNext } 를 돌려준다.
// cursor는 직전 페이지의 nextCursor. 첫 페이지는 cursor 없이 요청한다.
export const VIDEO_PAGE_SIZE = 20;

const EMPTY_PAGE = { items: [], nextCursor: null, hasNext: false };

export const getAllVideos = async ({ cursor } = {}) => {
  const response = await api.get("/video/all", {
    params: { cursor: cursor ?? undefined, size: VIDEO_PAGE_SIZE },
  });
  return response.data ?? EMPTY_PAGE;
};

export const getMyVideos = async ({ cursor } = {}) => {
  const response = await api.get("/video/myVideos", {
    params: { cursor: cursor ?? undefined, size: VIDEO_PAGE_SIZE },
  });
  return response.data ?? EMPTY_PAGE;
};

export const getVideoById = async (videoId) => {
  const response = await api.get(`/video/${videoId}`);
  return response.data;
};

export const getPresignedUrl = async (questionId) => {
  const response = await api.get("/video/presigned", {
    params: { questionId },
  });
  return response.data;
};

export const uploadToS3 = async (presignedUrl, videoFile) => {
  try {
    await fetch(presignedUrl, {
      method: "PUT",
      body: videoFile,
      headers: {
        "Content-Type": "video/webm",
      },
    });
  } catch (error) {
    console.error("S3 업로드 실패:", error);
    throw error;
  }
};

export const completeUpload = async (questionId, videoKey, isOpen) => {
  console.log("업로드 완료 요청 파라미터:", { questionId, videoKey, isOpen });
  const response = await api.post("/video/complete-upload", {
    questionId,
    videoKey,
    isOpen,
  });
  return response.data;
};

export const updateVideoVisibility = async (videoId, isOpen) => {
  const response = await api.put(`/video/${videoId}/change/visibility`, isOpen);
  return response.data;
};

export const deleteVideo = async (videoId) => {
  const response = await api.delete(`/video/${videoId}/delete`);
  return response.data;
};
