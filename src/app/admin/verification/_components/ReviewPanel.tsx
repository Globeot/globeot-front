"use client";

import { useState } from "react";
import { Check, ChevronDown, FileX, Mail, Send } from "lucide-react";
import type {
  MissingType,
  Submission,
} from "../../../../types/verification";
import {
  approveSubmission,
  getApiError,
  markMissing,
} from "../../../../lib/verificationApi";
import {
  GPA_MAX,
  TEST_CONFIG,
  calcConvertedScore,
  formatLanguageScore,
  getScoreOptions,
  isValidGpa,
} from "../../../../lib/score";
import { formatDateTime } from "../../../../lib/format";
import MissingConfirmModal from "./MissingConfirmModal";

interface ReviewPanelProps {
  submission: Submission;
  /** 등록·누락 처리 후 목록 새로고침 */
  onUpdated: () => Promise<void> | void;
}

const MISSING_BUTTONS = [
  { type: "gpa", label: "GPA 누락" },
  { type: "language", label: "어학성적표 누락" },
] as const;

export default function ReviewPanel({
  submission,
  onUpdated,
}: ReviewPanelProps) {
  const [gpaInput, setGpaInput] = useState("");
  const [scoreInput, setScoreInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 누락 처리 (Lovable: 누락 버튼은 토글, 둘 다 켤 수 있음)
  const [missingTypes, setMissingTypes] = useState<MissingType[]>([]);
  const [missingModalOpen, setMissingModalOpen] = useState(false);
  const [missingProcessing, setMissingProcessing] = useState(false);
  const [missingError, setMissingError] = useState<string | null>(null);

  const config = TEST_CONFIG[submission.testType];
  const isApproved = submission.status === "approved";

  const gpa = Number(gpaInput);
  const gpaValid = gpaInput !== "" && isValidGpa(gpa);
  const score = Number(scoreInput);
  const convertedScore =
    gpaValid && scoreInput !== ""
      ? calcConvertedScore(submission.testType, gpa, score)
      : null;

  async function handleSubmit() {
    if (convertedScore === null) return;

    setSubmitting(true);
    setError(null);
    try {
      await approveSubmission(submission.id, { gpa, languageScore: score });
      setGpaInput("");
      setScoreInput("");
      await onUpdated();
    } catch (err) {
      setError(getApiError(err).message ?? "등록에 실패했어요. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  const hasMissing = missingTypes.length > 0;

  function toggleMissing(type: MissingType) {
    setMissingTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }

  function closeMissingModal() {
    if (missingProcessing) return;
    setMissingModalOpen(false);
    setMissingError(null);
  }

  async function handleMissingConfirm() {
    if (!hasMissing) return;

    setMissingProcessing(true);
    setMissingError(null);
    try {
      // 버튼 순서(GPA → 어학)대로 보냄
      const ordered = MISSING_BUTTONS.map((b) => b.type).filter((t) =>
        missingTypes.includes(t),
      );
      await markMissing(submission.id, ordered);
      setMissingModalOpen(false);
      setMissingTypes([]);
      // 삭제된 제출은 목록에서 빠지고, page에서 다음 대기 건으로 자동 이동
      await onUpdated();
    } catch (err) {
      setMissingError(
        getApiError(err).message ?? "메일 발송에 실패했어요. 다시 시도해주세요.",
      );
    } finally {
      setMissingProcessing(false);
    }
  }

  const busy = submitting || missingProcessing;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="font-semibold text-gray-900">{submission.nickname}</h2>
      <p className="mt-0.5 text-xs text-gray-500">
        {submission.email} · {config.label}
      </p>

      {isApproved && (
        <div className="mt-4 flex gap-2 rounded-xl bg-secondary px-4 py-3 text-xs">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          <div>
            <p className="text-accent-foreground">
              이미 승인된 제출이에요 · 환산 점수{" "}
              {submission.convertedScore?.toFixed(2)}점
            </p>
            {submission.approvedAt && (
              <p className="mt-0.5 text-gray-500">
                승인 시각 {formatDateTime(submission.approvedAt)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* GPA */}
      <label
        htmlFor="gpa"
        className="mt-5 block text-sm font-medium text-gray-800"
      >
        GPA ({GPA_MAX} 만점)
      </label>
      <input
        id="gpa"
        type="number"
        inputMode="decimal"
        step="0.01"
        min={0}
        max={GPA_MAX}
        placeholder="예: 3.92"
        value={gpaInput}
        onChange={(e) => setGpaInput(e.target.value)}
        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
      />
      {gpaInput !== "" && !gpaValid && (
        <p className="mt-1 text-xs text-red-500">
          0 ~ {GPA_MAX} 사이로 입력해주세요
        </p>
      )}

      {/* 어학 점수 */}
      <label
        htmlFor="language-score"
        className="mt-5 block text-sm font-medium text-gray-800"
      >
        {config.scoreLabel}
      </label>
      <div className="relative mt-2">
        <select
          id="language-score"
          value={scoreInput}
          onChange={(e) => setScoreInput(e.target.value)}
          className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-2.5 pr-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
        >
          <option value="">점수 선택</option>
          {getScoreOptions(submission.testType).map((v) => (
            <option key={v} value={v}>
              {formatLanguageScore(submission.testType, v)}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>

      {/* 환산 점수 */}
      <div className="mt-5 rounded-xl bg-secondary py-5 text-center">
        <p className="text-xs text-gray-500">환산 점수</p>
        <p className="mt-1 text-2xl font-bold text-primary">
          {convertedScore !== null ? convertedScore.toFixed(2) : "-"}
        </p>
        <p className="mt-1 text-xs text-gray-500">/ 100점 만점</p>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={convertedScore === null || hasMissing || busy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/40"
      >
        <Send className="h-4 w-4" />
        {submitting ? "등록 중..." : "점수 등록"}
      </button>
      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      {/* 누락 처리: 토글로 표시 → 반려 메일 보내기 → 확인 모달 → 메일 발송 + 제출 삭제 */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {MISSING_BUTTONS.map(({ type, label }) => {
          const active = missingTypes.includes(type);

          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => toggleMissing(type)}
              disabled={busy}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                active
                  ? "border-red-400 bg-red-50 text-red-600"
                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FileX className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {hasMissing && (
        <>
          <p className="mt-2 text-xs text-red-500">
            누락으로 표시한 항목이 있으면 환산 점수를 등록할 수 없어요. 같은
            버튼을 다시 눌러 취소할 수 있어요.
          </p>
          <button
            type="button"
            onClick={() => {
              setMissingError(null);
              setMissingModalOpen(true);
            }}
            disabled={busy}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-red-300"
          >
            <Mail className="h-4 w-4" />
            반려 안내 메일 보내기
          </button>
        </>
      )}

      {missingModalOpen && hasMissing && (
        <MissingConfirmModal
          submission={submission}
          missingTypes={missingTypes}
          processing={missingProcessing}
          error={missingError}
          onConfirm={handleMissingConfirm}
          onClose={closeMissingModal}
        />
      )}
    </section>
  );
}
