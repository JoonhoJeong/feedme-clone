"use client";

import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { savePost, type SavePostInput } from "./actions";

/** 변환 결과를 '저장한 글'로 보관한다. 실패해도 변환 결과 화면은 그대로 두고 다시 시도할 수 있다. */
export function SaveButton({ post }: { post: SavePostInput }) {
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      try {
        const result = await savePost(post);
        if (result.ok) {
          setSaved(true);
          toast.success("저장했어요. 저장한 글에서 다시 볼 수 있어요.");
        } else {
          toast.error(result.error);
        }
      } catch {
        toast.error("저장하지 못했어요. 네트워크 상태를 확인하고 다시 시도해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" onClick={save} disabled={pending}>
        {saved ? <BookmarkCheckIcon data-icon="inline-start" /> : <BookmarkIcon data-icon="inline-start" />}
        {pending ? "저장 중…" : saved ? "다시 저장" : "저장"}
      </Button>
      {saved && (
        <Link href="/saved" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
          저장한 글 보기
        </Link>
      )}
    </div>
  );
}

/** 로그아웃 상태에서 저장 버튼 자리에 보이는 안내. 로그인하면 변환 화면으로 돌아온다. */
export function SaveLoginPrompt() {
  return (
    <p className="text-sm text-muted-foreground">
      <Link href="/auth/login?next=%2F" className="underline underline-offset-4 hover:text-foreground">
        로그인하면 저장할 수 있어요
      </Link>
    </p>
  );
}
