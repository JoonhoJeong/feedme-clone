import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { createClient } from "@/lib/supabase/server";

export async function AuthHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-end gap-2 px-4 pt-4 sm:px-6">
      {isSignedIn ? (
        <>
          <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            저장한 글
          </Link>
          <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            설정
          </Link>
          <SignOutButton />
        </>
      ) : (
        <Link href="/auth/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
          로그인
        </Link>
      )}
    </header>
  );
}
