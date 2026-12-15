/**
 * 서버 시각 문자열 → Date
 * 백엔드는 UTC로 저장하고 시간대 표시 없이("2026-12-01T14:20:00") 내려줘서, 표시가 없으면 UTC로 읽음
 */
export function parseServerDate(iso: string): Date {
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  return new Date(hasZone ? iso : `${iso}Z`);
}

/** 서버 시각 문자열 → 내 시간대 기준 "2026-12-01 14:20" */
export function formatDateTime(iso: string): string {
  const d = parseServerDate(iso);
  if (Number.isNaN(d.getTime())) return iso;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}
