import { createClient } from "@/lib/supabase/server";
import { ConverterWithSave } from "./converter-with-save";
import { ThemeToggle } from "@/features/url-to-markdown/theme-toggle";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-semibold tracking-tight">URL → Markdown</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            웹 페이지 본문을 Markdown으로 바꿔 LLM에 바로 넘기세요.
          </p>
        </div>
        <ThemeToggle />
      </div>
      <ConverterWithSave signedIn={Boolean(data?.claims)} />
    </main>
  );
}
