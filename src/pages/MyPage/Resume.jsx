import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HiPlus } from "react-icons/hi";
import { FaFileAlt } from "react-icons/fa";
import { mockResumes } from "@mocks/resumeMock";
import { formatDate } from "@utils/dateFormat";

const ACCEPTED_TYPES = ".pdf,.png,.jpg,.jpeg";

function ResumeCard({ resume }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* 가로가 긴 카드. 위쪽 60%는 미리보기, 아래는 제목과 등록 날짜 */}
      <div className="flex aspect-[16/10] flex-col">
        <div className="h-[60%] w-full bg-gray-100">
          {resume.thumbnail ? (
            <img
              src={resume.thumbnail}
              alt={`${resume.title} 미리보기`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-indigo-50 text-indigo-400">
              <FaFileAlt size={36} />
              <span className="font-medium text-xs">
                {resume.fileType || "문서"}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-center px-4">
          <h3 className="truncate font-bold text-base text-gray-800">
            {resume.title}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {formatDate(resume.createdAt)} 등록
          </p>
        </div>
      </div>
    </div>
  );
}

function ResumeAddModal({ isOpen, onClose, onAdd }) {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const reset = () => {
    setTitle("");
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    // 제목을 비워 두면 파일 이름(확장자 제외)을 제목으로 쓴다.
    if (selected && !title) {
      setTitle(selected.name.replace(/\.[^.]+$/, ""));
    }
  };

  const handleSubmit = () => {
    if (!file || !title.trim()) return;
    onAdd({ title: title.trim(), file });
    reset();
    onClose();
  };

  return (
    <div
      className="fixed left-0 top-0 z-[100] flex h-screen w-screen items-center justify-center bg-black/30"
      onMouseDown={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="w-[480px] rounded-2xl bg-white p-6 shadow-lg">
        <h3 className="mb-6 font-bold text-xl">이력서 등록</h3>

        <label className="mb-2 block font-medium text-sm text-gray-700">
          이력서 파일
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          onChange={handleFileChange}
          className="mb-1 block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-600 hover:file:bg-indigo-100"
        />
        <p className="mb-5 text-xs text-gray-400">PDF, PNG, JPG 파일</p>

        <label className="mb-2 block font-medium text-sm text-gray-700">
          문서 이름
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예) 백엔드 개발자 이력서"
          className="mb-6 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg px-4 py-2 font-medium text-gray-600 hover:bg-gray-100"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!file || !title.trim()}
            className="rounded-lg bg-indigo-500 px-4 py-2 font-medium text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            등록
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResumePage() {
  const [resumes, setResumes] = useState(mockResumes);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const objectUrlsRef = useRef([]);

  // 화면을 떠날 때 미리보기용으로 만든 임시 URL을 정리한다.
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  // 백엔드 연동 전이라 업로드 대신 화면 목록에만 추가한다. (새로고침하면 사라짐)
  const handleAdd = ({ title, file }) => {
    const isImage = file.type.startsWith("image/");
    let thumbnail = null;
    if (isImage) {
      thumbnail = URL.createObjectURL(file);
      objectUrlsRef.current.push(thumbnail);
    }

    setResumes((prev) => [
      {
        id: Date.now(),
        title,
        thumbnail,
        fileType: isImage ? null : file.name.split(".").pop()?.toUpperCase(),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  return (
    // 넓은 화면에서 한쪽으로 퍼지지 않도록 최대 너비를 두고 가운데 정렬한다.
    <div className="mx-auto w-full max-w-5xl px-6 py-4">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-bold text-2xl">내 이력서 관리</h2>
          <p className="mt-1 text-sm text-gray-500">
            이력서를 등록해 두세요. Pro 플랜에서는 이 이력서로 맞춤 질문과
            피드백을 받을 수 있어요.{" "}
            <Link
              to="/myPage/plan"
              className="font-medium text-indigo-600 hover:underline"
            >
              Pro 플랜 보기
            </Link>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex shrink-0 items-center gap-1 self-start rounded-lg bg-indigo-500 px-4 py-2 font-medium text-white transition-colors duration-200 hover:bg-indigo-600 sm:self-auto"
        >
          <HiPlus size={18} />
          이력서 등록
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="flex h-[50vh] items-center justify-center text-gray-500">
          등록된 이력서가 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} />
          ))}
        </div>
      )}

      <ResumeAddModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}
