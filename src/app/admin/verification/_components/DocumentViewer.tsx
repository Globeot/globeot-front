"use client";

import { useState } from "react";
import { FileImage } from "lucide-react";
import type { Submission } from "../../../../types/verification";

type DocTab = "gpa" | "language";

const TABS: { value: DocTab; label: string }[] = [
  { value: "gpa", label: "GPA 화면" },
  { value: "language", label: "어학 성적표" },
];

interface DocumentViewerProps {
  submission: Submission | null;
}

export default function DocumentViewer({ submission }: DocumentViewerProps) {
  const [tab, setTab] = useState<DocTab>("gpa");
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const src = submission
    ? tab === "gpa"
      ? submission.gpaImageUrl
      : submission.languageImageUrl
    : null;

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="mb-4 flex gap-2">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            disabled={!submission}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
              tab === value
                ? "bg-primary text-primary-foreground"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <FileImage className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex h-[calc(100vh-240px)] min-h-[480px] items-start justify-center overflow-auto rounded-xl bg-gray-50 p-4">
        {!src ? (
          <p className="self-center text-sm text-gray-400">
            왼쪽 목록에서 제출을 선택하세요
          </p>
        ) : failedSrc === src ? (
          <p className="self-center text-sm text-gray-400">
            이미지를 불러올 수 없어요
          </p>
        ) : (
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            title="새 탭에서 원본 보기"
            className="block w-full max-w-3xl"
          >
            {/* 외부 이미지 도메인 설정 없이 쓰려고 next/image 대신 img 사용 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={tab === "gpa" ? "GPA 화면" : "어학 성적표"}
              className="w-full rounded-lg shadow-sm"
              onError={() => setFailedSrc(src)}
            />
          </a>
        )}
      </div>
    </section>
  );
}
