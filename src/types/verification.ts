export type TestType = "TOEFL_OLD" | "TOEFL_NEW" | "IELTS";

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

/** 점수 등록 시 백엔드로 보내는 값 */
export interface ApprovePayload {
  /** GPA 백분위 (100점 만점) */
  gpaPercent: number;
  /** TOEFL / IELTS 원점수 */
  languageScore: number;
  /** 최종 환산 점수 (100점 만점) */
  convertedScore: number;
}

/** 누락 처리 종류 */
export type MissingType = "gpa" | "language";
