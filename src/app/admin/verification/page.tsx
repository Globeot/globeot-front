"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Submission } from "../../../types/verification";
import {
  ADMIN_ONLY_CODE,
  fetchSubmissions,
  getApiError,
} from "../../../lib/verificationApi";
import SubmissionList from "./_components/SubmissionList";
import DocumentViewer from "./_components/DocumentViewer";
import ReviewPanel from "./_components/ReviewPanel";

export default function AdminVerificationPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);

  const loadSubmissions = useCallback(async () => {
    setError(null);
    try {
      const data = await fetchSubmissions();
      setSubmissions(data);
      // 선택했던 제출이 없어졌으면(누락 처리 등) 첫 번째 대기 건으로 이동
      setSelectedId((prev) =>
        prev !== null && data.some((s) => s.id === prev)
          ? prev
          : ((data.find((s) => s.status === "pending") ?? data[0])?.id ?? null),
      );
    } catch (err) {
      // 관리자가 아니면 서버가 403(ADMIN4031)을 줌
      if (getApiError(err).code === ADMIN_ONLY_CODE) {
        setForbidden(true);
        return;
      }
      setError("목록을 불러오지 못했어요.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const selected = submissions.find((s) => s.id === selectedId) ?? null;

  if (forbidden) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-24 text-center">
        <h1 className="text-xl font-bold text-gray-900">
          승인되지 않은 페이지예요
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          관리자 계정으로만 볼 수 있어요. 권한이 필요하면 운영진에게
          문의해주세요.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          홈으로 가기
        </Link>
      </div>
    );
  }

  return (
    // 레이아웃에 이미 <main>이 있어서 div 사용
    <div className="mx-auto max-w-7xl px-6 py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">관리자 · 성적 검수</h1>
        <p className="mt-1 text-sm text-gray-500">
          제출된 이미지를 확인하고 점수를 입력해 등록하세요
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-gray-500">불러오는 중...</p>
      ) : error ? (
        <div className="flex items-center gap-3 text-sm text-red-500">
          {error}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadSubmissions();
            }}
            className="underline"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-[300px_minmax(0,1fr)_340px] items-start gap-6">
          <SubmissionList
            submissions={submissions}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />

          {/* key로 선택이 바뀔 때마다 탭·입력값 초기화 */}
          <DocumentViewer
            key={`viewer-${selected?.id ?? "none"}`}
            submission={selected}
          />

          {selected ? (
            <ReviewPanel
              key={`panel-${selected.id}`}
              submission={selected}
              onUpdated={loadSubmissions}
            />
          ) : (
            <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-400">
              왼쪽 목록에서 제출을 선택하세요
            </section>
          )}
        </div>
      )}
    </div>
  );
}
