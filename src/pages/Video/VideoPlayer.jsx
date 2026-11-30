import { useEffect, useRef, useState } from "react";
import { LuPictureInPicture2, LuPlay, LuRotateCcw } from "react-icons/lu";

// 길이 보정이 오래 걸리면(느린 네트워크 등) 이 시간 뒤에는 그냥 컨트롤을 연다.
const READY_FALLBACK_MS = 4000;

/**
 * 면접 영상 플레이어.
 *
 * 브라우저 녹화(MediaRecorder)로 만든 WebM에는 영상 길이 정보가 없어서, 처음엔 길이를
 * Infinity로 알고 재생바가 끝에 붙어 있다가 몇 초 뒤에야 제자리를 찾는다.
 * 메타데이터를 읽자마자 맨 끝으로 한 번 탐색시켜 실제 길이를 알아낸 뒤 처음으로 되돌린다.
 * 이 보정은 S3에서 파일 끝부분을 받아 와야 끝나므로, 끝나기 전에 재생하면 첫 재생만
 * 재생바가 어긋났다. 그래서 길이를 알아낼 때까지 컨트롤을 잠깐 막아 둔다.
 */
export default function VideoPlayer({ src, poster }) {
  const videoRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  // 가운데 큰 재생 버튼: 아직 한 번도 재생하지 않았을 때와, 끝까지 본 뒤(다시 보기)에만 띄운다.
  const [hasStarted, setHasStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const pipSupported =
    typeof document !== "undefined" && document.pictureInPictureEnabled;

  useEffect(() => {
    setIsReady(false);
    setHasStarted(false);
    setIsEnded(false);
    const timer = setTimeout(() => setIsReady(true), READY_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [src]);

  const handleLoadedMetadata = (e) => {
    const video = e.currentTarget;
    if (video.duration !== Infinity && !Number.isNaN(video.duration)) {
      setIsReady(true);
      return;
    }
    const restore = () => {
      if (video.duration === Infinity) return; // 아직 모르면 다음 이벤트를 기다린다
      video.removeEventListener("durationchange", restore);
      video.currentTime = 0;
      setIsReady(true);
    };
    video.addEventListener("durationchange", restore);
    video.currentTime = Number.MAX_SAFE_INTEGER;
  };

  const handlePlayClick = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isEnded) video.currentTime = 0;
    video.play().catch((err) => console.error("재생 실패:", err));
  };

  const showPlayOverlay = isReady && (!hasStarted || isEnded);

  const openPip = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current?.requestPictureInPicture();
      }
    } catch (err) {
      console.error("PIP 전환 실패:", err);
    }
  };

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls={isReady}
          // 기본 컨트롤 메뉴의 "다운로드"를 숨긴다. (화면에서 쉽게 받지 못하게 할 뿐,
          // 영상 주소 자체를 막지는 못한다. 주소는 1시간 뒤 만료되는 presigned URL이다.)
          controlsList="nodownload"
          onContextMenu={(e) => e.preventDefault()}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => {
            setHasStarted(true);
            setIsEnded(false);
          }}
          onEnded={() => setIsEnded(true)}
          preload="metadata"
          className="h-full w-full"
        />
        {showPlayOverlay && (
          <button
            type="button"
            onClick={handlePlayClick}
            aria-label={isEnded ? "다시 보기" : "재생"}
            className="group absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-200 hover:bg-black/30"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow-xl transition-transform duration-200 group-hover:scale-105">
              {isEnded ? (
                <LuRotateCcw size={30} />
              ) : (
                <LuPlay size={32} className="ml-1" fill="currentColor" />
              )}
            </span>
          </button>
        )}
        {!isReady && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/60 to-transparent py-4 font-medium text-sm text-white">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            영상 준비 중...
          </div>
        )}
      </div>

      {/* PIP(화면 속 화면) 안내: 브라우저 메뉴에만 있으면 무엇인지 알기 어려워 버튼과 설명을 둔다 */}
      {pipSupported && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-indigo-50/70 px-4 py-2.5">
          <p className="flex items-center gap-2 text-xs text-gray-600">
            <LuPictureInPicture2
              size={16}
              className="shrink-0 text-indigo-500"
            />
            <span>
              <strong className="font-bold text-gray-800">PIP 모드</strong>로
              영상을 작은 창에 띄워 두면, 피드백이나 다른 화면을 보면서도 계속
              볼 수 있어요.
            </span>
          </p>
          <button
            type="button"
            onClick={openPip}
            disabled={!isReady}
            className="shrink-0 rounded-lg bg-white px-3 py-1.5 font-medium text-xs text-indigo-600 shadow-sm ring-1 ring-indigo-100 transition-colors duration-150 hover:bg-indigo-100 disabled:opacity-50"
          >
            작은 창으로 보기
          </button>
        </div>
      )}
    </div>
  );
}
