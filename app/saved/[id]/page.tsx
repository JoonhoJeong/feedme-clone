import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExportCard } from "@/features/markdown-export/export-card";
import { MarkdownView } from "@/features/markdown-export/markdown-view";
import { DeleteButton } from "@/features/saved-posts/delete-button";
import { formatSavedAt, sourceDomain } from "@/features/saved-posts/source";
import { createClient } from "@/lib/supabase/server";

export default async function SavedPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect(`/auth/login?next=${encodeURIComponent(`/saved/${id}`)}`);

  // RLS hides other users' rows, so a stranger's id looks the same as a missing one.
  const { data: post } = await supabase
    .from("saved_posts")
    .select("id, url, title, author, markdown, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (!post) notFound();

  const title = post.title || "제목 없음";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon data-icon="inline-start" />
          저장한 글
        </Link>
        <DeleteButton id={post.id} title={title} redirectTo="/saved" />
      </div>

      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="text-sm text-muted-foreground">
          {post.author && <>{post.author} · </>}
          {formatSavedAt(post.saved_at)} 저장
        </p>
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {sourceDomain(post.url)} 원문 보기
          <ExternalLinkIcon className="size-3.5" />
        </a>
      </header>

      <ExportCard title={post.title} markdown={post.markdown} />

      <Card>
        <CardContent>
          <MarkdownView markdown={post.markdown} />
        </CardContent>
      </Card>
    </main>
  );
}
