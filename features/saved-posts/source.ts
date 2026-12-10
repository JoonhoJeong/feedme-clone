/** 저장한 글 목록에 보여 줄 출처 도메인. www.는 뗀다. */
export function sourceDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const savedAtParts = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** 저장 시각을 한국 시간 기준 `2026. 12. 9. 12:05` 형식으로 보여 준다. */
export function formatSavedAt(iso: string): string {
  const p = Object.fromEntries(savedAtParts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}. ${p.month}. ${p.day}. ${p.hour}:${p.minute}`;
}
