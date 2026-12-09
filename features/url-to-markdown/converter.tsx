"use client";

import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import {
  AI_TARGETS,
  PROMPT_PRESETS,
  buildPayload,
  fileNameFromTitle,
  resolvePrompt,
  type PromptChoice,
} from "./export";
import { MarkdownView } from "./markdown-view";
import { parseHttpUrl } from "./url";

type Result = { title: string; author: string; markdown: string };
type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "result"; result: Result };

const URL_ERROR = "http:// 또는 https://로 시작하는 올바른 URL을 입력해 주세요.";

export function Converter() {
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [choice, setChoice] = useState<PromptChoice>(null);
  const [custom, setCustom] = useState("");
  const [copied, setCopied] = useState(false);
  const [clipboardBlocked, setClipboardBlocked] = useState(false);
  const controller = useRef<AbortController | null>(null);

  const loading = status.kind === "loading";
  const prompt = resolvePrompt(choice, custom);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!parseHttpUrl(url)) {
      setUrlError(true);
      return;
    }
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setClipboardBlocked(false);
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
      setStatus({ kind: "result", result: data as Result });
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
    setChoice(null);
    setCustom("");
    setCopied(false);
    setClipboardBlocked(false);
  }

  async function writeClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setClipboardBlocked(false);
      return true;
    } catch {
      setClipboardBlocked(true);
      return false;
    }
  }

  async function copy(markdown: string) {
    if (await writeClipboard(markdown)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function download(result: Result) {
    const blob = new Blob([result.markdown], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = fileNameFromTitle(result.title);
    a.click();
    URL.revokeObjectURL(href);
    toast.success(`${a.download} 파일을 내려받았어요.`);
  }

  async function openIn(target: (typeof AI_TARGETS)[number], markdown: string) {
    if (!(await writeClipboard(buildPayload(prompt, markdown)))) return;
    window.open(target.url, "_blank", "noopener,noreferrer");
    toast.success(
      `${prompt ? "프롬프트와 본문" : "본문"}을 클립보드에 복사했어요. 새 탭에서 붙여넣기(⌘V · Ctrl+V)하세요.`,
    );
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

          <Card>
            <CardHeader>
              <CardTitle>내보내기</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="max-sm:w-full"
                  onClick={() => copy(status.result.markdown)}
                >
                  {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
                  {copied ? "복사됨" : "복사하기"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="max-sm:w-full"
                  onClick={() => download(status.result)}
                >
                  <DownloadIcon data-icon="inline-start" />
                  .md 다운로드
                </Button>
              </div>

              <Separator />

              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold">
                  LLM으로 넘기기{" "}
                  <span className="font-normal text-muted-foreground">· 프롬프트는 선택사항</span>
                </h3>
                <div className="flex flex-wrap gap-2" role="group" aria-label="프롬프트 선택">
                  {[...PROMPT_PRESETS, { id: "custom", label: "직접 입력" }].map((p) => (
                    <Button
                      key={p.id}
                      type="button"
                      size="sm"
                      variant={choice === p.id ? "default" : "outline"}
                      className={cn("rounded-full")}
                      aria-pressed={choice === p.id}
                      onClick={() => setChoice(choice === p.id ? null : (p.id as PromptChoice))}
                    >
                      {p.label}
                    </Button>
                  ))}
                </div>
                {choice === "custom" && (
                  <div className="flex flex-col gap-1.5">
                    <Input
                      autoFocus
                      autoComplete="off"
                      placeholder="예: 핵심 3가지만 bullet로 정리해줘"
                      aria-label="직접 입력한 프롬프트"
                      value={custom}
                      onChange={(e) => setCustom(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">한 번만 쓰이며 저장되지 않아요.</p>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {prompt
                    ? `ChatGPT·Claude로 열 때 클립보드에 "${prompt}" + 본문이 복사돼요.`
                    : "ChatGPT·Claude로 열 때 클립보드에 본문만 복사돼요."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {AI_TARGETS.map((t) => (
                    <Button
                      key={t.id}
                      type="button"
                      size="lg"
                      className="max-sm:w-full"
                      onClick={() => openIn(t, status.result.markdown)}
                    >
                      {t.label}로 열기
                      <ArrowUpRightIcon data-icon="inline-end" />
                    </Button>
                  ))}
                </div>
              </div>

              {clipboardBlocked && (
                <Alert variant="destructive">
                  <AlertCircleIcon />
                  <AlertTitle>클립보드에 복사하지 못했어요</AlertTitle>
                  <AlertDescription>
                    브라우저가 클립보드 쓰기를 막았어요. 권한을 허용한 뒤 다시 시도하거나, 아래 본문을
                    직접 선택해 복사해 주세요.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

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
