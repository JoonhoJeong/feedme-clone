export const PROMPT_PRESETS = [
  { id: "summary", label: "요약해줘", text: "요약해줘" },
  { id: "translate", label: "한국어로 번역해줘", text: "한국어로 번역해줘" },
  { id: "simple", label: "쉽게 설명해줘", text: "쉽게 설명해줘" },
] as const;

export type PromptChoice = (typeof PROMPT_PRESETS)[number]["id"] | "custom" | null;

export const AI_TARGETS = [
  { id: "chatgpt", label: "ChatGPT", url: "https://chatgpt.com/" },
  { id: "claude", label: "Claude", url: "https://claude.ai/new" },
] as const;

/** 선택된 프롬프트 문장. 고르지 않았거나 직접 입력이 비어 있으면 빈 문자열. */
export function resolvePrompt(choice: PromptChoice, custom: string): string {
  if (choice === "custom") return custom.trim();
  return PROMPT_PRESETS.find((p) => p.id === choice)?.text ?? "";
}

/** 클립보드에 넣을 내용: `프롬프트 + 빈 줄 + 본문`. 프롬프트가 없으면 본문만. */
export function buildPayload(prompt: string, markdown: string): string {
  return prompt ? `${prompt}\n\n${markdown}` : markdown;
}

/** 페이지 제목으로 다운로드 파일 이름을 만든다. 제목이 없으면 page.md. */
export function fileNameFromTitle(title: string): string {
  const base = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
    .trim();
  return base ? `${base}.md` : "page.md";
}
