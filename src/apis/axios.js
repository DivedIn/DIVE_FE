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
  (error) => {
    // 401 = 로그인이 없거나 만료됨(액세스 토큰 유효시간 2시간).
    // 로그인 정보를 지우고 로그인 화면으로 보낸다.
    // (예전 코드는 없는 경로(/api/auth/refresh)로 토큰 갱신을 시도했고, 백엔드의 /auth/refresh도
    //  유효한 액세스 토큰을 요구해서 만료된 뒤에는 갱신할 방법이 없었다.)
    if (error.response?.status === 401) {
      const auth = useAuthStore.getState();
      if (auth.isAuthenticated) {
        auth.logout();
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
      if (!window.location.pathname.startsWith("/login")) {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  },
);

export default api;
