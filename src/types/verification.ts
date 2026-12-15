/** 개정 전 TOEFL은 백엔드에서 더 이상 받지 않음 */
export type TestType = "TOEFL_NEW" | "IELTS";

export type SubmissionStatus = "pending" | "approved";

export interface Submission {
  id: number;
  nickname: string;
  email: string;
  testType: TestType;
  /** 파견 희망 학기 (예: "2027-1") */
  semester: string;
  /** 제출 시각 (ISO 문자열) */
  submittedAt: string;
  status: SubmissionStatus;
  gpaImageUrl: string;
  languageImageUrl: string;
  /** 승인 전에는 null */
  convertedScore: number | null;
  /** 승인 전에는 null */
  approvedAt: string | null;
}

/**
 * 점수 등록 시 백엔드로 보내는 값 (POST /admin/verifications/{id}/approve)
 * 백분위·환산 점수는 서버가 공식 환산표로 계산해서 저장함
 */
export interface ApprovePayload {
  /** 학점 원점수 (4.3 만점, 예: 3.92) */
  gpa: number;
  /** 어학 원점수 (TOEFL 1.0~6.0 / IELTS 6.0~9.0, 0.5 단위) */
  languageScore: number;
}

/** 누락 처리 종류 */
export type MissingType = "gpa" | "language";
