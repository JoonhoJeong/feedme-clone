"use client";

import { AlertCircleIcon, ArrowUpRightIcon, CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

import {
  AI_TARGETS,
  PROMPT_PRESETS,
  buildPayload,
  fileNameFromTitle,
  resolvePrompt,
  type PromptChoice,
} from "./export";

/** 복사하기, .md 다운로드, ChatGPT·Claude로 열기. 변환 결과와 저장한 글 상세가 함께 쓴다. */
export function ExportCard({ title, markdown }: { title: string; markdown: string }) {
  const [choice, setChoice] = useState<PromptChoice>(null);
  const [custom, setCustom] = useState("");
  const [copied, setCopied] = useState(false);
  const [clipboardBlocked, setClipboardBlocked] = useState(false);

  const prompt = resolvePrompt(choice, custom);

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

  async function copy() {
    if (await writeClipboard(markdown)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = fileNameFromTitle(title);
    a.click();
    URL.revokeObjectURL(href);
    toast.success(`${a.download} 파일을 내려받았어요.`);
  }

  async function openIn(target: (typeof AI_TARGETS)[number]) {
    if (!(await writeClipboard(buildPayload(prompt, markdown)))) return;
    window.open(target.url, "_blank", "noopener,noreferrer");
    toast.success(
      `${prompt ? "프롬프트와 본문" : "본문"}을 클립보드에 복사했어요. 새 탭에서 붙여넣기(⌘V · Ctrl+V)하세요.`,
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>내보내기</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="max-sm:w-full" onClick={copy}>
            {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
            {copied ? "복사됨" : "복사하기"}
          </Button>
          <Button type="button" variant="outline" className="max-sm:w-full" onClick={download}>
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold">
            LLM으로 넘기기 <span className="font-normal text-muted-foreground">· 프롬프트는 선택사항</span>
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
              <Button key={t.id} type="button" size="lg" className="max-sm:w-full" onClick={() => openIn(t)}>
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
              브라우저가 클립보드 쓰기를 막았어요. 권한을 허용한 뒤 다시 시도하거나, 아래 본문을 직접 선택해
              복사해 주세요.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
