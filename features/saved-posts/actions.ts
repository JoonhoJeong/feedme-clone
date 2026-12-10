"use server";

import { revalidatePath } from "next/cache";

import { parseHttpUrl } from "@/features/url-to-markdown/url";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };
export type SavePostInput = { url: string; title: string; author: string; markdown: string };

const SAVE_ERROR = "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
const DELETE_ERROR = "삭제하지 못했어요. 잠시 후 다시 시도해 주세요.";

async function signedInClient() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? supabase : null;
}

/** 변환 결과를 저장한다. 같은 사용자·URL이면 기존 글을 갱신한다(저장 시각은 DB 트리거가 새로 정한다). */
export async function savePost(input: SavePostInput): Promise<ActionResult> {
  const supabase = await signedInClient();
  if (!supabase) return { ok: false, error: "로그인한 뒤에 저장할 수 있어요." };

  const url = parseHttpUrl(input.url);
  if (!url) return { ok: false, error: SAVE_ERROR };

  const { error } = await supabase
    .from("saved_posts")
    .upsert(
      { url: url.href, title: input.title, author: input.author, markdown: input.markdown },
      { onConflict: "user_id,url" },
    );
  if (error) return { ok: false, error: SAVE_ERROR };

  revalidatePath("/saved");
  return { ok: true };
}

/** 저장한 글을 영구 삭제한다. 소유자가 아니면 RLS 때문에 아무 행도 지워지지 않는다. */
export async function deletePost(id: string): Promise<ActionResult> {
  const supabase = await signedInClient();
  if (!supabase) return { ok: false, error: "로그인한 뒤에 삭제할 수 있어요." };

  const { error } = await supabase.from("saved_posts").delete().eq("id", id);
  if (error) return { ok: false, error: DELETE_ERROR };

  revalidatePath("/saved");
  return { ok: true };
}
