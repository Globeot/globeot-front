"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/** 로그인·로그아웃(auth-changed)이나 다른 탭의 변경을 따라감 */
function subscribe(onChange: () => void) {
  window.addEventListener("auth-changed", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("auth-changed", onChange);
    window.removeEventListener("storage", onChange);
  };
}
const getHasToken = () => !!localStorage.getItem("accessToken");
/** 서버 렌더링 중에는 아직 모름 */
const getServerHasToken = () => null;

/**
 * /admin 이하 페이지 접근 제한
 * - 로그인 안 했으면 로그인 페이지로 보냄
 * - 관리자 여부는 프로필 API에 role이 없어서 여기서 판별하지 않음.
 *   관리자 API가 403(ADMIN4031)을 주면 각 페이지에서 "접근 권한이 없어요"를 보여줌
 *   (실제 권한 검사는 서버의 users.role = ADMIN)
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const hasToken = useSyncExternalStore(
    subscribe,
    getHasToken,
    getServerHasToken,
  );
  const ready = USE_MOCK || hasToken === true;

  useEffect(() => {
    if (!USE_MOCK && hasToken === false) router.replace("/login");
  }, [hasToken, router]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-10 text-sm text-gray-500">
        확인 중...
      </div>
    );
  }

  return <>{children}</>;
}
