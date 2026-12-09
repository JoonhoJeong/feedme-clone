import { extractMarkdown } from "@/features/url-to-markdown/extract";
import { parseHttpUrl } from "@/features/url-to-markdown/url";

const FETCH_TIMEOUT_MS = 15_000;

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown } | null;
  const url = typeof body?.url === "string" ? parseHttpUrl(body.url) : null;
  if (!url) return fail("http:// 또는 https://로 시작하는 올바른 URL을 입력해 주세요.", 400);

  let html: string;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; UrlToMarkdown/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) return fail(`페이지를 가져오지 못했어요 (HTTP ${res.status}).`, 502);
    html = await res.text();
  } catch {
    return fail("서버가 이 주소의 페이지를 가져오지 못했어요. 주소를 확인하고 다시 시도해 주세요.", 502);
  }

  try {
    const extracted = await extractMarkdown(html, url.href);
    if (!extracted.markdown) {
      return fail(
        "본문을 찾지 못했어요. 로그인이 필요한 페이지이거나 자바스크립트로만 그려지는 페이지일 수 있어요.",
        422,
      );
    }
    return Response.json(extracted);
  } catch {
    return fail("본문을 변환하지 못했어요.", 500);
  }
}
