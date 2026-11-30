import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { IoMdArrowBack } from "react-icons/io";

export default function SettingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedSet, selectedQuestions } = location.state || {};
  const videoRef = useRef(null);
  // 지금 켜져 있는 스트림. state는 정리 함수(cleanup)에서 옛날 값(null)으로 보여서 카메라가
  // 꺼지지 않았다. 항상 최신 값을 보는 ref로 들고 있다가 끈다.
  const streamRef = useRef(null);
  // 카메라 연결 요청 번호. 요청이 겹치면 마지막 요청 결과만 쓰고 앞의 것은 바로 끈다.
  const requestIdRef = useRef(0);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const [devices, setDevices] = useState({
    videoDevices: [],
    audioDevices: [],
  });
  const [selectedDevices, setSelectedDevices] = useState({
    videoDeviceId: "",
    audioDeviceId: "",
  });
  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const getDevices = async () => {
    try {
      const probe = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      // 브라우저(시스템)가 기본으로 고른 장치. 목록의 첫 번째 장치는 아이폰 연속성 카메라나
      // OBS 같은 가상 카메라일 수 있어 검은 화면이 나오므로, 기본 장치를 처음 값으로 쓴다.
      const defaultVideoId = probe.getVideoTracks()[0]?.getSettings().deviceId;
      const defaultAudioId = probe.getAudioTracks()[0]?.getSettings().deviceId;
      probe.getTracks().forEach((track) => track.stop());

      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(
        (device) => device.kind === "videoinput",
      );
      const audioDevices = devices.filter(
        (device) => device.kind === "audioinput",
      );

      setDevices({ videoDevices, audioDevices });

      if (videoDevices.length > 0 && audioDevices.length > 0) {
        const pick = (list, id) =>
          list.find((d) => d.deviceId === id)?.deviceId ?? list[0].deviceId;
        const initialDevices = {
          videoDeviceId: pick(videoDevices, defaultVideoId),
          audioDeviceId: pick(audioDevices, defaultAudioId),
        };
        console.log("Initial devices:", initialDevices);
        setSelectedDevices(initialDevices);
      }
    } catch (err) {
      console.error(err);
      setError(`장치 접근 오류: ${err.name} - ${err.message}`);
    }
  };

  const getStream = async () => {
    const requestId = ++requestIdRef.current;
    try {
      setIsLoading(true);

      stopStream();

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedDevices.videoDeviceId
            ? { exact: selectedDevices.videoDeviceId }
            : undefined,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: {
          deviceId: selectedDevices.audioDeviceId
            ? { exact: selectedDevices.audioDeviceId }
            : undefined,
        },
      });

      // 그 사이에 더 새로운 요청이 있었다면 이 스트림은 쓰지 않고 바로 끈다.
      if (requestId !== requestIdRef.current) {
        newStream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = newStream;
      setStream(newStream);
      setError("");
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError("카메라/마이크 접근에 실패했습니다. 권한을 확인해주세요.");
      console.error(err);
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  };

  const handleDeviceChange = (type, deviceId) => {
    setSelectedDevices((prev) => ({
      ...prev,
      [type]: deviceId,
    }));
  };

  useEffect(() => {
    getDevices();
    // 페이지를 떠나면(다음·뒤로가기·다른 메뉴) 카메라를 끈다.
    // 아직 연결 중인 요청이 있으면 그 결과도 버리도록 요청 번호를 올린다.
    return () => {
      requestIdRef.current += 1;
      stopStream();
    };
  }, []);

  // <video>는 항상 화면에 두고, 스트림이 바뀔 때마다 연결한다.
  // (예전에는 연결 중엔 <video>를 그리지 않아서, 스트림을 붙일 대상이 없어 검은 화면이 됐다.)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    // autoPlay만으로는 브라우저에 따라 첫 프레임에서 멈춰 있는 경우가 있어 재생을 직접 시작한다.
    if (stream) video.play().catch(() => {});
  }, [stream]);

  useEffect(() => {
    if (selectedDevices.videoDeviceId && selectedDevices.audioDeviceId) {
      getStream();
    }
  }, [selectedDevices]);

  useEffect(() => {
    console.log("Current devices:", selectedDevices);
  }, [selectedDevices]);

  const handlePrevious = () => {
    requestIdRef.current += 1;
    stopStream();
    navigate(-1);
  };

  const handleNext = () => {
    requestIdRef.current += 1;
    stopStream(); // 면접 화면이 카메라를 새로 연다
    navigate("/interview", {
      state: {
        selectedSet,
        selectedQuestions,
        selectedDevices,
      },
    });
  };
  return (
    <>
      <div className="flex h-[calc(100vh-48px)] w-[calc(100vw-256px)] overflow-hidden">
        <div className="flex w-full flex-col overflow-hidden">
          <div className="sticky top-0 z-10 flex items-center justify-between bg-white p-4">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevious}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                <IoMdArrowBack size={20} />
              </button>
              <h2 className="font-bold text-2xl">카메라/마이크 설정</h2>
            </div>
          </div>

          <div className="flex h-[calc(100vh-192px)] w-full items-center justify-center overflow-y-auto bg-gray-100">
            <div className="flex w-1/2 flex-col items-center space-y-6">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-xl">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full scale-x-[-1] object-cover"
                />
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <span className="text-lg text-white">
                      카메라 연결 중...
                    </span>
                  </div>
                ) : error ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gray-900 p-4">
                    <span className="text-center text-lg text-red-500">
                      {error}
                    </span>
                    <button
                      onClick={getDevices}
                      className="rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                    >
                      다시 시도
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="flex w-full justify-center gap-4">
                <div className="w-full">
                  <label className="block font-medium text-sm text-gray-700">
                    카메라
                  </label>
                  <select
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-white p-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={selectedDevices.videoDeviceId}
                    onChange={(e) =>
                      handleDeviceChange("videoDeviceId", e.target.value)
                    }
                  >
                    {devices.videoDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label ||
                          `카메라 ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-full">
                  <label className="block font-medium text-sm text-gray-700">
                    마이크
                  </label>
                  <select
                    className="mt-1 block w-full rounded-lg border border-gray-300 bg-white p-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={selectedDevices.audioDeviceId}
                    onChange={(e) =>
                      handleDeviceChange("audioDeviceId", e.target.value)
                    }
                  >
                    {devices.audioDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label ||
                          `마이크 ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t p-4">
            <button
              onClick={handleNext}
              disabled={!!error || isLoading}
              className={`rounded-lg px-4 py-2 text-white ${
                !error && !isLoading
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "cursor-not-allowed bg-gray-300"
              }`}
            >
              다음
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
