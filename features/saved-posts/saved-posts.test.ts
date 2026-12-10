import { beforeEach, describe, expect, test, vi } from "vitest";

const { upsert, eq, del, getClaims, revalidatePath } = vi.hoisted(() => {
  const eq = vi.fn();
  return { upsert: vi.fn(), eq, del: vi.fn(() => ({ eq })), getClaims: vi.fn(), revalidatePath: vi.fn() };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getClaims },
    from: () => ({ upsert, delete: del }),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath }));

import { deletePost, savePost } from "./actions";
import { formatSavedAt, sourceDomain } from "./source";

const post = { url: " https://www.example.com/a?x=1 ", title: "제목", author: "저자", markdown: "# 본문" };

beforeEach(() => {
  vi.clearAllMocks();
  getClaims.mockResolvedValue({ data: { claims: { sub: "user-1" } } });
  upsert.mockResolvedValue({ error: null });
  eq.mockResolvedValue({ error: null });
});

describe("저장한 글 출처와 시각 표시", () => {
  test("출처 도메인은 www를 뗀 호스트 이름이다", () => {
    expect(sourceDomain("https://www.example.com/a/b?x=1")).toBe("example.com");
    expect(sourceDomain("http://blog.example.co.kr/p")).toBe("blog.example.co.kr");
  });

  test("저장 시각은 한국 시간 기준 날짜와 시각으로 보여 준다", () => {
    expect(formatSavedAt("2026-12-09T03:05:00Z")).toBe("2026. 12. 9. 12:05");
  });
});

describe("savePost", () => {
  test("로그인 상태에서 같은 사용자·URL 기준으로 upsert한다", async () => {
    expect(await savePost(post)).toEqual({ ok: true });
    expect(upsert).toHaveBeenCalledWith(
      { url: "https://www.example.com/a?x=1", title: "제목", author: "저자", markdown: "# 본문" },
      { onConflict: "user_id,url" },
    );
    expect(revalidatePath).toHaveBeenCalledWith("/saved");
  });

  test("로그아웃 상태에서는 저장하지 않고 실패를 돌려준다", async () => {
    getClaims.mockResolvedValue({ data: null });
    const result = await savePost(post);
    expect(result.ok).toBe(false);
    expect(upsert).not.toHaveBeenCalled();
  });

  test("저장소 오류는 실패 결과로 돌려준다", async () => {
    upsert.mockResolvedValue({ error: { message: "boom" } });
    const result = await savePost(post);
    expect(result).toEqual({ ok: false, error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." });
  });

  test("http/https가 아닌 URL은 저장하지 않는다", async () => {
    const result = await savePost({ ...post, url: "ftp://example.com" });
    expect(result.ok).toBe(false);
    expect(upsert).not.toHaveBeenCalled();
  });
});

describe("deletePost", () => {
  test("로그인 상태에서 id로 삭제하고 목록을 갱신한다", async () => {
    expect(await deletePost("abc")).toEqual({ ok: true });
    expect(eq).toHaveBeenCalledWith("id", "abc");
    expect(revalidatePath).toHaveBeenCalledWith("/saved");
  });

  test("로그아웃 상태에서는 삭제하지 않는다", async () => {
    getClaims.mockResolvedValue({ data: null });
    expect((await deletePost("abc")).ok).toBe(false);
    expect(del).not.toHaveBeenCalled();
  });

  test("저장소 오류는 실패 결과로 돌려준다", async () => {
    eq.mockResolvedValue({ error: { message: "boom" } });
    expect((await deletePost("abc")).ok).toBe(false);
  });
});
