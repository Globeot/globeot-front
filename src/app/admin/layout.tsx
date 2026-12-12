"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getMyProfile } from "../../lib/user";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

type AccessState = "checking" | "allowed" | "forbidden";

/**
 * 관리자 여부 판별
 * TODO: 백엔드에서 관리자 구분 값(예: profile.role === "ADMIN")을 확정하면 맞게 수정
 * 지금은 role 값이 없으면 전부 막힘 → mock 모드에서는 통과
 */
function isAdmin(profile: unknown): boolean {
  return (profile as { role?: string } | null)?.role === "ADMIN";
}

/**
 * /admin 이하 모든 페이지 접근 제한 (화면용)
 * 실제 권한 검사는 백엔드 API에서 해야 함 — 여기서는 일반 사용자가 화면을 못 보게만 막음
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [access, setAccess] = useState<AccessState>(
    USE_MOCK ? "allowed" : "checking",
  );

  useEffect(() => {
    if (USE_MOCK) return;

    const token = localStorage.getItem("accessToken");
    if (!token) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    getMyProfile()
      .then((profile) => {
        if (!cancelled) setAccess(isAdmin(profile) ? "allowed" : "forbidden");
      })
      .catch(() => {
        if (!cancelled) setAccess("forbidden");
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (access === "checking") {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 text-sm text-gray-500">
        권한 확인 중...
      </div>
    );
  }

  if (access === "forbidden") {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 py-24 text-center">
        <h1 className="text-xl font-bold text-gray-900">
          접근 권한이 없어요
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          관리자만 볼 수 있는 페이지예요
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

  return <>{children}</>;
}
