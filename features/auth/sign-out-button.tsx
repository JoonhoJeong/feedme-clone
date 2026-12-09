"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await createClient().auth.signOut();
    // Refresh so the shared header (a server component) drops the signed-in state.
    router.replace("/");
    router.refresh();
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
      로그아웃
    </Button>
  );
}
