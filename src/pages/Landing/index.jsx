import { useState, useEffect, useRef } from "react";
import { IoIosArrowDown } from "react-icons/io";
import LandingHero from "@components/LandingHero";

export default function LandingPage() {
  const [showArrow, setShowArrow] = useState(true);
  const lastSectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowArrow(!entry.isIntersecting);
      },
      {
        root: null,
        rootMargin: "0px",
        threshold: 0.8,
      },
    );

    if (lastSectionRef.current) {
      observer.observe(lastSectionRef.current);
    }

    return () => {
      if (lastSectionRef.current) {
        observer.unobserve(lastSectionRef.current);
      }
    };
  }, []);

  return (
    <div className="h-screen snap-y snap-mandatory overflow-y-scroll scrollbar-hide">
      <main className="bg-[#F5F5F7]">
        <section className="relative flex h-screen snap-start flex-col justify-start overflow-hidden px-20 pt-32">
          {/* 바닥의 옅은 물결: "DIVE(잠수)" 분위기 */}
          <svg
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 80 C240 40 480 120 720 80 C960 40 1200 120 1440 80 L1440 160 L0 160 Z"
              fill="#6366F1"
              opacity="0.06"
            />
            <path
              d="M0 110 C260 70 520 150 780 110 C1040 70 1240 140 1440 110 L1440 160 L0 160 Z"
              fill="#3B82F6"
              opacity="0.07"
            />
          </svg>

          {/* 오른쪽 히어로 그래픽 (예전 interview.png 자리) */}
          <LandingHero className="absolute bottom-[14%] right-[6%] hidden w-[42%] max-w-[620px] lg:block" />

          <div className="mt-[7vh] font-bold text-6xl text-[#1D1D1F]">
            <h1 className="mb-4 ml-8">막막한 기술 면접,</h1>
            <h1 className="mb-4 ml-8">
              <span className="text-indigo-600">DIVE</span>와 함께
            </h1>
            <h1 className="mb-4 ml-8">
              {/* 깊이 들어간다는 느낌으로 indigo → blue 그라데이션 */}
              <span className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                DEEP DIVE
              </span>{" "}
              해요!
            </h1>
          </div>
        </section>
        {/* <section className="flex h-screen snap-start items-center justify-center">
          <h1 className="mb-7 font-bold text-3xl text-[#1D1D1F]">Second</h1>
        </section>
        <section className="flex h-screen snap-start items-center justify-center">
          <h1 className="mb-7 font-bold text-3xl text-[#1D1D1F]">Third</h1>
        </section>
        <section className="flex h-screen snap-start items-center justify-center">
          <h1 className="mb-7 font-bold text-3xl text-[#1D1D1F]">Fourth</h1>
        </section>
        <section
          ref={lastSectionRef}
          className="flex h-screen snap-start items-center justify-center"
        >
          <h1 className="mb-7 font-bold text-3xl text-[#1D1D1F]">Last</h1>
        </section>
        {showArrow && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 transform">
            <IoIosArrowDown
              size={48}
              className="animate-bounce text-gray-800"
            />
          </div>
        )} */}
      </main>
    </div>
  );
}
