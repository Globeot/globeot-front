import api from "./api";
import { calcConvertedScore } from "./score";
import type {
  ApprovePayload,
  MissingType,
  Submission,
} from "../types/verification";

/** .env.local에 NEXT_PUBLIC_USE_MOCK=true 넣으면 백엔드 없이 mock 데이터로 동작 */
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/**
 * mock 모드에서 화면 상태 테스트용 (.env.local)
 * - NEXT_PUBLIC_MOCK_SCENARIO=empty   → 목록이 빈 상태
 * - NEXT_PUBLIC_MOCK_SCENARIO=error   → 목록 불러오기 실패
 * - NEXT_PUBLIC_MOCK_SCENARIO=missing-error → 누락 처리 실패
 * - NEXT_PUBLIC_MOCK_SCENARIO=many  → 실제 서버처럼 90건 (긴 목록 확인용)
 */
const MOCK_SCENARIO = process.env.NEXT_PUBLIC_MOCK_SCENARIO;

const mockDelay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

/** 다른 API와 같은 응답 형식 ({ isSuccess, code, message, result })이라고 가정 */
type ApiResponse<T> = {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
};

/** GET /admin/verifications — 제출 전체 (서버에서 최신순 정렬, 관리자 아니면 403) */
export async function fetchSubmissions(): Promise<Submission[]> {
  if (USE_MOCK) {
    await mockDelay(400);
    if (MOCK_SCENARIO === "error") throw new Error("mock: 목록 불러오기 실패");
    if (MOCK_SCENARIO === "empty") return [];
    return mockSubmissions.map((s) => ({ ...s }));
  }
  const { data } = await api.get<ApiResponse<Submission[]>>(
    "/admin/verifications",
  );
  return data.result;
}

/** 승인 전이면 새로 등록, 승인된 제출이면 덮어쓰기. 환산 점수는 서버가 계산 */
export async function approveSubmission(
  id: number,
  payload: ApprovePayload,
): Promise<void> {
  if (USE_MOCK) {
    mockSubmissions = mockSubmissions.map(
      (s): Submission =>
        s.id === id
          ? {
              ...s,
              status: "approved",
              convertedScore: calcConvertedScore(
                s.testType,
                payload.gpa,
                payload.languageScore,
              ),
              approvedAt: new Date().toISOString(),
            }
          : s,
    );
    return;
  }

  await api.post(`/admin/verifications/${id}/approve`, payload);
}

/**
 * 누락 처리: POST /admin/verifications/{id}/reject
 * 서버가 "[글로벗] 지원 인증 반려 안내" 메일을 보낸 뒤 제출을 삭제함 (메일 실패 시 삭제 안 함)
 *
 * 서버가 받는 type: "gpa" | "language" (한 번에 하나)
 * TODO: 둘 다 누락이면 "both"를 보냄 — 백엔드에 "both" 지원 추가 요청 필요
 *       (지금 서버는 "누락 종류는 gpa 또는 language 여야 합니다" 400 에러를 줌, 메일·삭제는 안 일어남)
 */
export async function markMissing(
  id: number,
  missingTypes: MissingType[],
): Promise<void> {
  const type = missingTypes.length > 1 ? "both" : missingTypes[0];

  if (USE_MOCK) {
    await mockDelay();
    if (MOCK_SCENARIO === "missing-error") {
      throw new Error("mock: 누락 처리 실패");
    }
    mockSubmissions = mockSubmissions.filter((s) => s.id !== id);
    return;
  }

  await api.post(`/admin/verifications/${id}/reject`, { type });
}

/** 서버 에러 응답({ code, message })에서 코드·메시지 꺼내기 */
export function getApiError(err: unknown): { code?: string; message?: string } {
  const data = (err as { response?: { data?: { code?: string; message?: string } } })
    ?.response?.data;
  return { code: data?.code, message: data?.message };
}

/** 관리자가 아닐 때 서버가 주는 에러 코드 (403) */
export const ADMIN_ONLY_CODE = "ADMIN4031";

/* ---------- mock 데이터 (public/mock/의 테스트 이미지 사용) ---------- */

let mockSubmissions: Submission[] = [
  {
    id: 1,
    nickname: "이화인123",
    email: "kim@ewha.ac.kr",
    testType: "TOEFL_NEW",
    semester: "2027-1",
    submittedAt: "2026-12-01T14:20:00",
    status: "pending",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: null,
    approvedAt: null,
  },
  {
    id: 2,
    nickname: "교환가자",
    email: "lee@ewha.ac.kr",
    testType: "IELTS",
    semester: "2027-2",
    submittedAt: "2026-12-02T09:05:00",
    status: "pending",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: null,
    approvedAt: null,
  },
  {
    id: 3,
    nickname: "뮌헨가고싶다",
    email: "park@ewha.ac.kr",
    testType: "TOEFL_NEW",
    semester: "2027-1",
    submittedAt: "2026-12-02T18:40:00",
    status: "pending",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: null,
    approvedAt: null,
  },
  {
    id: 4,
    nickname: "파리가고싶다",
    email: "choi@ewha.ac.kr",
    testType: "TOEFL_NEW",
    semester: "2027-1",
    submittedAt: "2026-11-27T10:32:00",
    status: "approved",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: 97.67,
    approvedAt: "2026-11-28T09:15:00",
  },
  {
    id: 5,
    nickname: "바르샤바파견",
    email: "jung@ewha.ac.kr",
    testType: "TOEFL_NEW",
    semester: "2027-2",
    submittedAt: "2026-11-26T16:48:00",
    status: "approved",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: 90.14,
    approvedAt: "2026-11-27T11:02:00",
  },
];

/** many 시나리오: 실제 서버처럼 목록을 90건으로 늘림 */
if (MOCK_SCENARIO === "many") {
  const NAMES = ["교환준비중", "런던가자", "토론토러버", "빈에서살래", "헬싱키행", "멜버른꿈나무", "도쿄유학", "암스테르담"];
  const extra: Submission[] = Array.from({ length: 85 }, (_, i) => {
    const id = 100 + i;
    const approved = i % 3 === 0;
    const day = String(1 + (i % 28)).padStart(2, "0");
    return {
      id,
      nickname: `${NAMES[i % NAMES.length]}${id}`,
      email: `user${id}@ewha.ac.kr`,
      testType: i % 2 === 0 ? "TOEFL_NEW" : "IELTS",
      semester: i % 2 === 0 ? "2027-1" : "2027-2",
      submittedAt: `2026-11-${day}T${String(8 + (i % 10)).padStart(2, "0")}:15:00Z`,
      status: approved ? "approved" : "pending",
      gpaImageUrl: "/mock/gpa.png",
      languageImageUrl: "/mock/language.png",
      convertedScore: approved ? 80 + (i % 20) : null,
      approvedAt: approved ? `2026-12-${day}T10:00:00Z` : null,
    };
  });
  mockSubmissions = [...mockSubmissions, ...extra];
}
