import api from "./api";
import type { ApprovePayload, Submission } from "../types/verification";

/** .env.local에 NEXT_PUBLIC_USE_MOCK=true 넣으면 백엔드 없이 mock 데이터로 동작 */
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/** 다른 API와 같은 응답 형식 ({ isSuccess, code, message, result })이라고 가정 */
type ApiResponse<T> = {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
};

// TODO: 엔드포인트 경로·응답 형식은 백엔드 명세에 맞게 수정
export async function fetchSubmissions(): Promise<Submission[]> {
  if (USE_MOCK) return mockSubmissions.map((s) => ({ ...s }));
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
