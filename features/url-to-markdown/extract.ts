import { parseHTML } from "linkedom";
import { Defuddle } from "defuddle/node";

export type Extracted = {
  title: string;
  author: string;
  markdown: string;
};

/** HTML에서 본문을 Markdown으로 추출한다. 본문이 비어 있으면 markdown은 빈 문자열이다. */
export async function extractMarkdown(html: string, url: string): Promise<Extracted> {
  const { document } = parseHTML(html);
  const result = await Defuddle(document as unknown as Document, url, { markdown: true });
  return {
    title: (result.title ?? "").trim(),
    author: (result.author ?? "").trim(),
    markdown: (result.content ?? "").trim(),
  };
}
