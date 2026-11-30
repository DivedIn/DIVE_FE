import axios from "axios";
import useAuthStore from "@store/authStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420"
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 백엔드는 응답을 { success, data, error } 로 감싸서 보낸다.
// 각 API 함수가 예전처럼 response.data 로 실제 데이터를 바로 쓰도록 여기서 한 번 벗겨낸다.
const isWrapped = (body) =>
  body !== null &&
  typeof body === "object" &&
  typeof body.success === "boolean" &&
  "data" in body;

api.interceptors.response.use(
  (response) => {
    if (isWrapped(response.data)) {
      response.data = response.data.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const refreshToken = useAuthStore.getState().getRefreshToken();
        const response = await axios.post("/api/auth/refresh", {
          refreshToken: refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        useAuthStore.getState().login({
          accessToken,
          refreshToken: newRefreshToken,
        });

        originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
