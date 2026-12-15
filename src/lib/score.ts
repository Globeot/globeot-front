import type { TestType } from "../types/verification";
import { gpaToPercentile } from "../app/application-db/gpaData";

/**
 * 환산 점수 계산 — 백엔드 ScoreCalculator, 지원 계산기(/application-db)와 같은 공식
 * 환산 점수 = 개정 TOEFL Overall / 6 × 50 + 학점 백분위 / 2  (100점 만점, 소수 둘째 자리 반올림)
 * IELTS는 ETS 환산표로 개정 TOEFL Overall로 바꾼 뒤 같은 식으로 계산
 *
 * 화면에는 미리보기로만 쓰고, 실제 저장되는 값은 서버가 계산함
 */

export const GPA_MAX = 4.3;

interface TestConfig {
  /** 목록·헤더에 표시되는 이름 */
  label: string;
  /** 입력 패널 라벨 */
  scoreLabel: string;
  /** 드롭다운 점수 목록 (높은 점수부터) — 서버가 받는 범위와 같음 */
  options: number[];
}

const range = (max: number, min: number) =>
  Array.from({ length: Math.round((max - min) / 0.5) + 1 }, (_, i) => max - i * 0.5);

export const TEST_CONFIG: Record<TestType, TestConfig> = {
  TOEFL_NEW: {
    label: "TOEFL (개정 후)",
    scoreLabel: "TOEFL Overall (6점 만점)",
    options: range(6, 1),
  },
  IELTS: {
    label: "IELTS",
    scoreLabel: "IELTS Overall (9점 만점)",
    options: range(9, 6),
  },
};

/** ETS 환산 기준표: IELTS Overall → 개정 TOEFL Overall */
const IELTS_TO_TOEFL_NEW: Record<string, number> = {
  "9.0": 6,
  "8.5": 6,
  "8.0": 6,
  "7.5": 5.5,
  "7.0": 5,
  "6.5": 4.5,
  "6.0": 4,
};

export function getScoreOptions(type: TestType): number[] {
  return TEST_CONFIG[type].options;
}

export function formatLanguageScore(_type: TestType, score: number): string {
  return score.toFixed(1);
}

export function isValidGpa(gpa: number): boolean {
  return Number.isFinite(gpa) && gpa >= 0 && gpa <= GPA_MAX;
}

/** GPA(4.3 만점) → 백분위 (이화여대 평균평점 백분위 환산기준표) */
export function toGpaPercent(gpa: number): number | null {
  if (!isValidGpa(gpa)) return null;
  return gpaToPercentile[gpa.toFixed(2)] ?? null;
}

/** 어학 점수 → 개정 TOEFL Overall */
function toToeflNew(type: TestType, score: number): number | null {
  if (type === "IELTS") return IELTS_TO_TOEFL_NEW[score.toFixed(1)] ?? null;
  return score >= 1 && score <= 6 ? score : null;
}

/** 최종 환산 점수 (100점 만점). 계산할 수 없는 값이면 null */
export function calcConvertedScore(
  type: TestType,
  gpa: number,
  languageScore: number,
): number | null {
  const percent = toGpaPercent(gpa);
  const toefl = toToeflNew(type, languageScore);
  if (percent === null || toefl === null) return null;
  return Math.round(((toefl / 6) * 50 + percent / 2) * 100) / 100;
}
