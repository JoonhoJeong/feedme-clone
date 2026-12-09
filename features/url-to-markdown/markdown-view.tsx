import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Markdown 원문을 렌더링한다. 스타일은 globals.css의 .markdown-body. */
export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
    </div>
  );
}
