import api from "./api";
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

// TODO: 엔드포인트 경로·응답 형식은 백엔드 명세에 맞게 수정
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

/** 승인 전이면 새로 등록, 승인된 제출이면 덮어쓰기 */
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
              convertedScore: payload.convertedScore,
              approvedAt: new Date().toISOString(),
            }
          : s,
    );
    return;
  }

  await api.post(`/admin/verifications/${id}/approve`, payload);
}

/**
 * 누락 처리 (PRD): 글로벗 사용자에게 "[글로벗] 지원 인증 반려 안내" 메일 발송 → 해당 제출(row) 삭제
 * - GPA·어학 둘 다 누락일 수 있어서 한 번에 여러 개를 보냄 (메일 1통 + 삭제 1번)
 * - 메일만 가고 삭제가 실패하는 일이 없도록 백엔드에서 API 하나로 묶어 처리
 *
 * TODO: 백엔드와 경로·body 형식 확정 후 수정 (지금은 가정한 값)
 */
export async function markMissing(
  id: number,
  missingTypes: MissingType[],
): Promise<void> {
  if (USE_MOCK) {
    await mockDelay();
    if (MOCK_SCENARIO === "missing-error") {
      throw new Error("mock: 누락 처리 실패");
    }
    mockSubmissions = mockSubmissions.filter((s) => s.id !== id);
    return;
  }

  await api.post(`/admin/verifications/${id}/missing`, { types: missingTypes });
}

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
    testType: "TOEFL_OLD",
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
    testType: "TOEFL_OLD",
    semester: "2027-2",
    submittedAt: "2026-11-26T16:48:00",
    status: "approved",
    gpaImageUrl: "/mock/gpa.png",
    languageImageUrl: "/mock/language.png",
    convertedScore: 90.14,
    approvedAt: "2026-11-27T11:02:00",
  },
];
