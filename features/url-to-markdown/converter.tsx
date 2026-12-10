"use client";

import { AlertCircleIcon, FileTextIcon, XIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ExportCard } from "@/features/markdown-export/export-card";
import { MarkdownView } from "@/features/markdown-export/markdown-view";

import { parseHttpUrl } from "./url";

export type ConvertedPost = { url: string; title: string; author: string; markdown: string };
type Result = Omit<ConvertedPost, "url">;
type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "result"; result: Result; url: string };

const URL_ERROR = "http:// 또는 https://로 시작하는 올바른 URL을 입력해 주세요.";

/** `renderActions`는 변환 결과 아래에 붙는 동작(예: 저장)을 상위에서 끼워 넣는 자리다. */
export function Converter({ renderActions }: { renderActions?: (post: ConvertedPost) => ReactNode }) {
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const controller = useRef<AbortController | null>(null);

  const loading = status.kind === "loading";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!parseHttpUrl(url)) {
      setUrlError(true);
      return;
    }
    controller.current?.abort();
    const submittedUrl = parseHttpUrl(url)!.href;
    const ctrl = new AbortController();
    controller.current = ctrl;
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
        signal: ctrl.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "페이지를 변환하지 못했어요.");
      setStatus({ kind: "result", result: data as Result, url: submittedUrl });
    } catch (err) {
      if (ctrl.signal.aborted) return;
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "페이지를 변환하지 못했어요.",
      });
    }
  }

  function clear() {
    controller.current?.abort();
    setUrl("");
    setUrlError(false);
    setStatus({ kind: "idle" });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} noValidate>
        <Field data-invalid={urlError || undefined}>
          <div className="flex flex-wrap gap-2">
            <Input
              className="h-10 min-w-60 flex-1"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://example.com/blog/post"
              aria-label="웹 페이지 URL"
              aria-invalid={urlError || undefined}
              disabled={loading}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setUrlError(false);
              }}
            />
            <div className="flex w-full gap-2 sm:w-auto">
              <Button type="button" variant="outline" size="lg" className="flex-1" onClick={clear}>
                <XIcon data-icon="inline-start" />
                지우기
              </Button>
              <Button type="submit" size="lg" className="flex-1" disabled={loading}>
                {loading ? "변환 중…" : "변환하기"}
              </Button>
            </div>
          </div>
          {urlError && <FieldError>{URL_ERROR}</FieldError>}
        </Field>
      </form>

      {status.kind === "idle" && (
        <Empty className="rounded-xl border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>변환할 페이지의 URL을 붙여넣으세요</EmptyTitle>
            <EmptyDescription>
              광고·메뉴를 걷어낸 본문만 Markdown으로 추출합니다. 결과는 복사하거나 .md로 받거나,
              ChatGPT·Claude로 바로 넘길 수 있어요.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {loading && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-live="polite">
          <Card>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        </div>
      )}

      {status.kind === "error" && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>페이지를 변환하지 못했어요</AlertTitle>
          <AlertDescription>{status.message}</AlertDescription>
        </Alert>
      )}

      {status.kind === "result" && (
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-balance">
              {status.result.title || "제목 없음"}
            </h2>
            {status.result.author && (
              <p className="text-sm text-muted-foreground">{status.result.author}</p>
            )}
          </header>

          {renderActions?.({ url: status.url, ...status.result })}

          <ExportCard title={status.result.title} markdown={status.result.markdown} />

          <Card>
            <CardContent>
              <MarkdownView markdown={status.result.markdown} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
