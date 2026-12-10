import { BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { DeleteButton } from "@/features/saved-posts/delete-button";
import { formatSavedAt, sourceDomain } from "@/features/saved-posts/source";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "저장한 글 · URL → Markdown" };

export default async function SavedPostsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/auth/login?next=%2Fsaved");

  const { data: posts, error } = await supabase
    .from("saved_posts")
    .select("id, url, title, saved_at")
    .order("saved_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-semibold tracking-tight">저장한 글</h1>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
          새로 변환하기
        </Link>
      </div>

      {error ? (
        <p className="text-sm text-muted-foreground">저장한 글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : posts.length === 0 ? (
        <Empty className="rounded-xl border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle>저장한 글이 없어요</EmptyTitle>
            <EmptyDescription>페이지를 변환한 뒤 &apos;저장&apos;을 누르면 여기에 모여요.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants()}>
              변환하러 가기
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y rounded-xl border">
          {posts.map((post) => (
            <li key={post.id} className="flex items-center gap-2 p-1 pr-2">
              <Link
                href={`/saved/${post.id}`}
                className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg px-3 py-2 hover:bg-muted"
              >
                <span className="truncate font-medium">{post.title || "제목 없음"}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {sourceDomain(post.url)} · {formatSavedAt(post.saved_at)}
                </span>
              </Link>
              <DeleteButton id={post.id} title={post.title || "제목 없음"} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
