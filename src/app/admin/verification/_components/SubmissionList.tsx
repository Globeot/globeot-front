"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import type { Submission } from "../../../../types/verification";
import { TEST_CONFIG } from "../../../../lib/score";
import { formatDateTime, parseServerDate } from "../../../../lib/format";

interface SubmissionListProps {
  submissions: Submission[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

const toTime = (iso: string | null) => (iso ? parseServerDate(iso).getTime() : 0);

export default function SubmissionList({
  submissions,
  selectedId,
  onSelect,
}: SubmissionListProps) {
  // 대기: 오래된 제출부터 / 완료: 최근 승인부터
  const { sorted, pendingCount, approvedCount } = useMemo(() => {
    const pending = submissions
      .filter((s) => s.status === "pending")
      .sort((a, b) => toTime(a.submittedAt) - toTime(b.submittedAt));
    const approved = submissions
      .filter((s) => s.status === "approved")
      .sort((a, b) => toTime(b.approvedAt) - toTime(a.approvedAt));

    return {
      sorted: [...pending, ...approved],
      pendingCount: pending.length,
      approvedCount: approved.length,
    };
  }, [submissions]);

  // 목록이 길어서(실서버 약 90건) 목록 칸 안에서만 스크롤
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-3">
      <div className="flex items-center justify-between px-3 py-2 text-xs text-gray-500">
        <span>검수 목록</span>
        <span>
          대기 {pendingCount} · 완료 {approvedCount}
        </span>
      </div>

      {sorted.length === 0 ? (
        <p className="px-3 py-8 text-center text-sm text-gray-400">
          검수할 제출이 없어요
        </p>
      ) : (
        <ul className="max-h-[calc(100vh-15rem)] space-y-1 overflow-y-auto pr-1">
          {sorted.map((s) => {
            const isSelected = s.id === selectedId;

            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSelect(s.id)}
                  className={`w-full rounded-xl px-3 py-3 text-left transition-colors ${
                    isSelected ? "bg-secondary" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {s.nickname}
                    </span>
                    {s.status === "approved" ? (
                      <span className="flex items-center gap-1 text-xs text-primary">
                        <Check className="h-3 w-3" />
                        승인 {s.convertedScore?.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">대기</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    {TEST_CONFIG[s.testType].label} · {s.semester} ·{" "}
                    {formatDateTime(s.submittedAt)}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
