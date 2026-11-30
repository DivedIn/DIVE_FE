import { useState } from "react";
import { Link } from "react-router-dom";
import { LuUser, LuLock } from "react-icons/lu";
import { useUser } from "@hooks/useUser";
import naverLogo from "@assets/icons/naver.svg";
import kakaoLogo from "@assets/icons/kakao.svg";

function Field({ id, label, icon: Icon, ...inputProps }) {
  return (
    <div>
      <label
        className="mb-1.5 block font-bold text-sm text-gray-700"
        htmlFor={id}
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          id={id}
          className="w-full rounded-xl border border-gray-200 bg-gray-50/60 py-3 pl-10 pr-4 font-medium text-sm text-gray-800 transition-colors duration-150 placeholder:text-gray-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
          {...inputProps}
        />
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { login, socialLogin } = useUser();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login.mutateAsync(formData);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F5F7] px-4 py-24">
      {/* 배경 빛 번짐 (랜딩과 같은 톤) */}
      <div className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-indigo-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-blue-300/40 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl bg-white/90 p-8 shadow-xl ring-1 ring-gray-100 backdrop-blur sm:p-10">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text font-bold text-3xl text-transparent"
          >
            DIVE
          </Link>
          <p className="mt-2 font-medium text-sm text-gray-500">
            다시 만나서 반가워요! 오늘도 깊게 준비해 볼까요?
          </p>
        </div>

        {/* 소셜 로그인 (각 서비스의 공식 색상 유지) */}
        <div className="space-y-2.5">
          <button
            onClick={() => socialLogin("kakao")}
            className="relative flex w-full items-center justify-center rounded-xl py-3 font-bold text-sm transition-opacity duration-150 hover:opacity-90"
            style={{ backgroundColor: "#FEE500", color: "rgba(0, 0, 0, 0.85)" }}
            type="button"
          >
            <img
              src={kakaoLogo}
              alt=""
              className="absolute left-5 h-[18px] w-[18px]"
            />
            카카오로 시작하기
          </button>
          <button
            onClick={() => socialLogin("naver")}
            className="relative flex w-full items-center justify-center rounded-xl py-3 font-bold text-sm text-white transition-opacity duration-150 hover:opacity-90"
            style={{ backgroundColor: "#03C75A" }}
            type="button"
          >
            <img src={naverLogo} alt="" className="absolute left-3 h-9 w-9" />
            네이버로 시작하기
          </button>
        </div>

        <div className="my-7 flex items-center gap-3 font-medium text-xs text-gray-400">
          <div className="h-px flex-1 bg-gray-200" />
          또는 아이디로 로그인
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field
            id="username"
            name="username"
            type="text"
            label="아이디"
            icon={LuUser}
            placeholder="아이디를 입력하세요"
            autoComplete="username"
            value={formData.username}
            onChange={handleChange}
          />
          <Field
            id="password"
            name="password"
            type="password"
            label="비밀번호"
            icon={LuLock}
            placeholder="비밀번호를 입력하세요"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
          />

          {login.isError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-center font-medium text-sm text-rose-600">
              {login.error?.message || "로그인에 실패했습니다."}
            </p>
          )}

          <button
            className="mt-2 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-500 py-3 font-bold text-white shadow-md transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
            type="submit"
            disabled={login.isPending}
          >
            {login.isPending ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-3 font-medium text-sm text-gray-500">
          <Link to="/find-account" className="hover:text-gray-800">
            아이디·비밀번호 찾기
          </Link>
          <span className="h-3 w-px bg-gray-300" />
          <Link
            to="/signup"
            className="font-bold text-indigo-600 hover:text-indigo-800"
          >
            회원가입
          </Link>
        </div>
      </div>
    </div>
  );
}
