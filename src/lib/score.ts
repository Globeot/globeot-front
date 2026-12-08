import type { TestType } from "../types/verification";

export const GPA_MAX = 4.3;

interface TestConfig {
  /** 목록·헤더에 표시되는 이름 */
  label: string;
  /** 입력 패널 라벨 */
  scoreLabel: string;
  min: number;
  max: number;
  step: number;
}

export const TEST_CONFIG: Record<TestType, TestConfig> = {
  TOEFL_OLD: {
    label: "TOEFL (개정 전)",
    scoreLabel: "TOEFL Total (120점 만점)",
    min: 0,
    max: 120,
    step: 1,
  },
  TOEFL_NEW: {
    label: "TOEFL (개정 후)",
    scoreLabel: "TOEFL Overall (6점 만점)",
    min: 1,
    max: 6,
    step: 0.5,
  },
  IELTS: {
    label: "IELTS",
    scoreLabel: "IELTS Overall (9점 만점)",
    min: 0,
    max: 9,
    step: 0.5,
  },
};

/** 드롭다운에 넣을 점수 목록 (높은 점수부터) */
export function getScoreOptions(type: TestType): number[] {
  const { min, max, step } = TEST_CONFIG[type];
  const count = Math.round((max - min) / step);
  return Array.from({ length: count + 1 }, (_, i) => round(max - i * step, 1));
}

export function formatLanguageScore(type: TestType, score: number): string {
  return TEST_CONFIG[type].step < 1 ? score.toFixed(1) : String(score);
}

export function isValidGpa(gpa: number): boolean {
  return Number.isFinite(gpa) && gpa >= 0 && gpa <= GPA_MAX;
}

/** GPA → 100점 만점 백분위 */
export function toGpaPercent(gpa: number): number {
  return round((gpa / GPA_MAX) * 100, 2);
}

/**
 * 어학 점수 → 100점 만점
 * TODO: 팀에서 정한 어학 환산표로 교체 (지금은 만점 대비 비율)
 */
export function toLanguagePercent(type: TestType, score: number): number {
  return round((score / TEST_CONFIG[type].max) * 100, 2);
}

// TODO: 팀에서 정한 가중치로 교체
const GPA_WEIGHT = 0.5;
const LANGUAGE_WEIGHT = 0.5;

/** 최종 환산 점수 (100점 만점) */
export function calcConvertedScore(
  type: TestType,
  gpa: number,
  languageScore: number,
): number {
  return round(
    toGpaPercent(gpa) * GPA_WEIGHT +
      toLanguagePercent(type, languageScore) * LANGUAGE_WEIGHT,
    2,
  );
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
