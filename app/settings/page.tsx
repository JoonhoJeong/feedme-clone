import { redirect } from "next/navigation";

import { ProfileForm } from "@/features/auth/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();

  // getClaims verifies the token signature; never trust an unverified session user.
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect("/auth/login?next=%2Fsettings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, display_name, updated_at")
    .eq("id", auth.claims.sub)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 px-4 py-8">
      <h1 className="font-heading text-xl font-semibold tracking-tight">설정</h1>
      {profile ? (
        <ProfileForm profile={profile} />
      ) : (
        <p className="text-sm text-muted-foreground">프로필을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      )}
    </main>
  );
}
