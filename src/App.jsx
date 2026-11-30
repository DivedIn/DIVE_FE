import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./routes/index";

// 기본값은 실패한 요청을 3번 재시도(1초·2초·4초 대기)해서, 에러가 나면 7초 가까이 로딩이 이어졌다.
// 서버가 응답한 에러(4xx/5xx)는 다시 보내도 결과가 같으니 재시도하지 않고,
// 네트워크 오류만 한 번 더 시도한다.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !error?.response && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppRoutes />
      </Router>
    </QueryClientProvider>
  );
}
