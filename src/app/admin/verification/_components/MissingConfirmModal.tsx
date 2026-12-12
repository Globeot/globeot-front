"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import type { MissingType, Submission } from "../../../../types/verification";

interface MissingConfirmModalProps {
  submission: Submission;
  missingTypes: MissingType[];
  processing: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** 메일 본문의 [학업 성적/어학 성적] 자리에 들어가는 말 (PRD) */
const MISSING_LABEL: Record<MissingType, string> = {
  gpa: "학업 성적",
  language: "어학 성적",
};

/** 누락 처리는 메일 발송 + 제출 삭제라 되돌릴 수 없어서 한 번 더 확인 */
export default function MissingConfirmModal({
  submission,
  missingTypes,
  processing,
  error,
  onConfirm,
  onClose,
}: MissingConfirmModalProps) {
  // ESC로 닫기 (처리 중에는 막음)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !processing) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [processing, onClose]);

  const missingText = missingTypes.map((t) => MISSING_LABEL[t]).join(", ");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={() => !processing && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="missing-modal-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <h2
            id="missing-modal-title"
            className="text-lg font-bold text-gray-900"
          >
            반려 안내 메일을 보낼까요?
          </h2>
        </div>

        <p className="mt-4 text-sm text-gray-700">
          <span className="font-semibold">{submission.nickname}</span>
          <span className="text-gray-500"> ({submission.email})</span>
        </p>
        <p className="mt-1 text-sm text-gray-700">
          누락 항목: <span className="font-semibold text-red-500">{missingText}</span>
        </p>

        <ul className="mt-3 space-y-1 rounded-xl bg-gray-50 px-4 py-3 text-xs text-gray-600">
          <li>· &quot;[글로벗] 지원 인증 반려 안내&quot; 메일이 발송돼요</li>
          <li>· 사용자가 다시 제출할 수 있도록 이 제출은 삭제돼요</li>
          <li className="font-medium text-red-500">
            · 메일 발송과 삭제는 되돌릴 수 없어요
          </li>
        </ul>

        {error && <p className="mt-3 text-xs text-red-500">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={processing}
            className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-red-300"
          >
            {processing ? "보내는 중..." : "메일 보내고 삭제"}
          </button>
        </div>
      </div>
    </div>
  );
}
