import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import Home from "@/app/page";

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getClaims: async () => ({ data: null }) } }),
}));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));

test("홈 화면은 URL 입력창과 빈 상태 안내를 보여준다", async () => {
  render(await Home());
  expect(screen.getByRole("heading", { level: 1, name: /URL → Markdown/ })).toBeInTheDocument();
  expect(screen.getByLabelText("웹 페이지 URL")).toBeInTheDocument();
  expect(screen.getByText("변환할 페이지의 URL을 붙여넣으세요")).toBeInTheDocument();
});

test("http/https가 아닌 입력은 변환하지 않고 오류를 보여준다", async () => {
  const fetchMock = vi.spyOn(globalThis, "fetch");
  render(await Home());
  fireEvent.change(screen.getByLabelText("웹 페이지 URL"), { target: { value: "ftp://example.com" } });
  fireEvent.click(screen.getByRole("button", { name: "변환하기" }));
  expect(screen.getByText(/올바른 URL을 입력해 주세요/)).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});
