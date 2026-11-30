import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoMdExit } from "react-icons/io";
import { FiVideo, FiSend, FiRotateCcw, FiCheckCircle } from "react-icons/fi";
import { HiArrowRight } from "react-icons/hi";
import Modal from "@components/Modal";
import { useUploadVideo } from "@hooks/useVideo";
import useAuthStore from "@store/authStore";

export default function InterviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);
  // 지금 켜져 있는 스트림. 정리 함수에서 state(stream)는 처음 값(null)으로 보여 카메라가
  // 꺼지지 않았다. 항상 최신 값을 보는 ref로 들고 있다가 끈다.
  const streamRef = useRef(null);
  const uploadVideoMutation = useUploadVideo();
  const { selectedSet, selectedQuestions, selectedDevices } =
    location.state || {};
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  // 답변(영상)을 제출한 질문 번호들. 버튼 문구와 "답변 없이 넘어갈지" 확인에 쓴다.
  const [submitted, setSubmitted] = useState(() => new Set());

  const currentQuestion = selectedQuestions?.[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === selectedQuestions.length - 1;
  const isSubmitted = submitted.has(currentQuestionIndex);

  const { userInfo } = useAuthStore();

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startTimer = () => {
    setTimer(0);
    timerRef.current = setInterval(() => {
      setTimer((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      stopTimer();
      chunksRef.current = [];
    }
  };

  const handleNextQuestion = () => {
    if (isRecording) {
      if (
        window.confirm(
          "녹화를 중단하고 다음 질문으로 넘어가시겠습니까? 현재 녹화 중인 영상은 저장되지 않습니다.",
        )
      ) {
        resetRecording();
        if (isLastQuestion) {
          setShowFinishModal(true);
        } else {
          setCurrentQuestionIndex((prev) => prev + 1);
        }
      }
    } else {
      if (
        !isSubmitted &&
        !window.confirm(
          isLastQuestion
            ? "이 질문에 답변하지 않았어요. 그래도 나갈까요?"
            : "이 질문에 답변하지 않았어요. 다음 질문으로 넘어갈까요?",
        )
      ) {
        return;
      }
      if (isLastQuestion) {
        setShowFinishModal(true);
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    }
  };

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const handleFinish = () => {
    stopStream();
    navigate("/");
  };

  const initializeStream = async () => {
    try {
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

      streamRef.current = newStream;
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        videoRef.current.play().catch(() => {});
      }
      setIsReady(true);
      setError("");
    } catch (err) {
      setError("카메라/마이크 연결에 실패했습니다.");
      setIsReady(false);
      console.error(err);
    }
  };

  useEffect(() => {
    if (!selectedSet || !selectedQuestions) {
      navigate("/practice");
      return;
    }
    initializeStream();

    // 페이지를 떠나면 녹화를 멈추고 카메라·마이크를 끈다.
    return () => {
      stopTimer();
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.ondataavailable = null;
        mediaRecorderRef.current.stop();
      }
      stopStream();
    };
  }, []);

  // 면접이 끝나면(종료 모달이 뜨면) 더 녹화할 일이 없으니 바로 카메라를 끈다.
  useEffect(() => {
    if (showFinishModal && !isRecording) {
      stopStream();
      setIsReady(false);
    }
  }, [showFinishModal, isRecording]);

  const handleExit = () => {
    if (isRecording) {
      if (
        window.confirm(
          "녹화를 중단하고 나가시겠습니까? 현재 녹화 중인 영상은 저장되지 않습니다.",
        )
      ) {
        resetRecording();
        stopStream();
        navigate("/");
      }
    } else {
      stopStream();
      navigate("/");
    }
  };

  const startRecording = () => {
    try {
      chunksRef.current = [];
      const options = {
        mimeType: "video/webm;codecs=vp8,opus",
      };

      if (!MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")) {
        options.mimeType = "video/webm";
      }

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        try {
          if (chunksRef.current.length > 0) {
            const videoBlob = new Blob(chunksRef.current, {
              type: "video/webm",
            });

            const answeredIndex = currentQuestionIndex;
            setSubmitted((prev) => new Set(prev).add(answeredIndex));
            setIsUploading(true);
            uploadVideoMutation.mutate(
              {
                questionId: currentQuestion.id,
                isOpen: false,
                videoBlob,
              },
              {
                onSuccess: () => {
                  console.log("Upload started successfully");
                  setIsUploading(false);
                },
                onError: (error) => {
                  console.error("Upload failed to start:", error);
                  setIsUploading(false);
                  setError("영상 업로드 시작에 실패했습니다.");
                },
              },
            );

            if (isLastQuestion) {
              setShowFinishModal(true);
            }
          }
        } catch (error) {
          setError("영상 업로드 준비에 실패했습니다.");
          console.error("Upload preparation failed:", error);
        } finally {
          chunksRef.current = [];
        }
      };

      mediaRecorder.start(500);
      setIsRecording(true);
      startTimer();
    } catch (err) {
      setError("녹화 시작에 실패했습니다.");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      stopTimer();
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (!selectedSet || !selectedQuestions) {
    return null;
  }

  return (
    <div className="flex h-[calc(100vh-48px)] flex-col">
      <div className="relative flex-shrink-0 bg-white p-6 shadow">
        <div className="mx-auto max-w-4xl">
          <h3 className="mb-2 font-medium text-gray-500">
            질문 {currentQuestionIndex + 1}/{selectedQuestions.length}
          </h3>
          <p className="font-bold text-xl text-gray-900">
            {currentQuestion?.contents}
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-gray-100 p-6">
        <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-black shadow-xl">
          <div className="absolute right-4 top-4 z-10">
            <div className="flex items-center gap-2 rounded-lg bg-black/50 px-3 py-1.5 text-white backdrop-blur-sm">
              {isReady && !isRecording && !isUploading && !isSubmitted && (
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500"></div>
                  <span className="font-medium text-sm">녹화 준비 완료</span>
                </div>
              )}
              {!isRecording && !isUploading && isSubmitted && (
                <div className="flex items-center gap-2">
                  <FiCheckCircle size={14} className="text-green-400" />
                  <span className="font-medium text-sm">답변 완료 · 분석 중</span>
                </div>
              )}
              {isRecording && (
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500"></div>
                  <span className="font-medium text-sm">녹화중</span>
                  <span className="font-medium text-sm tabular-nums">
                    {formatTime(timer)}
                  </span>
                </div>
              )}
              {isUploading && (
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-500"></div>
                  <span className="font-medium text-sm">업로드중</span>
                </div>
              )}
            </div>
          </div>

          {error ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-lg text-red-500">{error}</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full scale-x-[-1] object-cover"
            />
          )}
        </div>
      </div>

      <div className="flex-shrink-0 border-t bg-white p-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          {/* 중간에 그만두는 나가기. 마지막 질문에서는 오른쪽 "나가기"가 대신하므로 숨긴다 */}
          {isLastQuestion ? (
            <span />
          ) : (
            <button
              onClick={handleExit}
              className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              <IoMdExit size={20} />
              나가기
            </button>
          )}
          <div className="flex gap-2">
            {/* 녹화 버튼: 녹화를 멈추는 순간 영상이 업로드되고 AI 피드백이 시작되므로 "답변 완료"로 부른다 */}
            <button
              onClick={toggleRecording}
              disabled={!isReady || isUploading}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium ${
                isRecording
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : isSubmitted
                    ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    : "bg-blue-500 text-white hover:bg-blue-600"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {isRecording ? (
                <FiSend size={18} />
              ) : isSubmitted ? (
                <FiRotateCcw size={18} />
              ) : (
                <FiVideo size={18} />
              )}
              {isRecording
                ? "답변 완료"
                : isSubmitted
                  ? "다시 녹화"
                  : "녹화 시작"}
            </button>
            {/* 마지막 질문: 면접을 마치고 나가는 버튼(빨간색) / 그 외: 다음 질문 */}
            {isLastQuestion ? (
              <button
                onClick={handleNextQuestion}
                disabled={isUploading}
                className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 font-medium text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IoMdExit size={18} />
                나가기
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                disabled={isUploading}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSubmitted && !isRecording
                    ? "bg-indigo-500 text-white hover:bg-indigo-600"
                    : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                다음 질문
                <HiArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
      <Modal
        isOpen={showFinishModal}
        onClose={() => setShowFinishModal(false)}
        onConfirm={handleFinish}
        title="면접이 종료되었습니다"
      >
        <p>정말 수고하셨습니다🥳</p>
        {submitted.size > 0 ? (
          <p>
            제출한 답변 {submitted.size}개를 분석하고 있어요. 잠시 기다리시면 AI
            피드백이 제공됩니다🤖
          </p>
        ) : (
          <p>이번 면접에서는 제출한 답변이 없어요.</p>
        )}
      </Modal>
    </div>
  );
}
