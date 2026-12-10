import { describe, expect, test } from "vitest";

import { buildPayload, fileNameFromTitle, resolvePrompt } from "@/features/markdown-export/export";
import { extractMarkdown } from "./extract";
import { parseHttpUrl } from "./url";

describe("parseHttpUrl", () => {
  test("http/https URL만 받아들인다", () => {
    expect(parseHttpUrl(" https://example.com/a ")?.href).toBe("https://example.com/a");
    expect(parseHttpUrl("http://example.com")).not.toBeNull();
    expect(parseHttpUrl("ftp://example.com")).toBeNull();
    expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
    expect(parseHttpUrl("그냥 글자")).toBeNull();
    expect(parseHttpUrl("")).toBeNull();
  });
});

describe("프롬프트와 내보내기", () => {
  test("프롬프트 + 빈 줄 + 본문 순서로 만들고, 프롬프트가 없으면 본문만 쓴다", () => {
    expect(buildPayload("요약해줘", "# 본문")).toBe("요약해줘\n\n# 본문");
    expect(buildPayload("", "# 본문")).toBe("# 본문");
  });

  test("직접 입력이 비어 있으면 프롬프트가 없다", () => {
    expect(resolvePrompt("custom", "  ")).toBe("");
    expect(resolvePrompt("custom", " 핵심만 ")).toBe("핵심만");
    expect(resolvePrompt("summary", "무시")).toBe("요약해줘");
    expect(resolvePrompt(null, "무시")).toBe("");
  });

  test("파일 이름은 제목에서 만들고 제목이 없으면 page.md", () => {
    expect(fileNameFromTitle("A/B: 제목?")).toBe("AB 제목.md");
    expect(fileNameFromTitle("  ")).toBe("page.md");
  });
});

describe("extractMarkdown (defuddle)", () => {
  test("제목·저자·Markdown 본문을 추출하고, 빈 페이지는 빈 본문을 낸다", async () => {
    const html = `<html><head><title>글 제목</title><meta name="author" content="김저자"></head>
      <body><article><h1>글 제목</h1><p>${"본문 문장입니다. ".repeat(30)}</p></article></body></html>`;
    const r = await extractMarkdown(html, "https://example.com/a");
    expect(r.title).toBe("글 제목");
    expect(r.author).toBe("김저자");
    expect(r.markdown).toContain("본문 문장입니다.");

    const empty = await extractMarkdown("<html><head></head><body></body></html>", "https://example.com/");
    expect(empty.markdown).toBe("");
  });
});
