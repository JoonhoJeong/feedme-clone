"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  updated_at: string;
};

// Locale-independent so the server and browser render the same text.
function formatUpdatedAt(iso: string) {
  return `${new Date(iso).toISOString().slice(0, 19).replace("T", " ")} (UTC)`;
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    const { error } = await createClient()
      .from("profiles")
      .update({ display_name: displayName.trim() || null })
      .eq("id", profile.id);

    setIsSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    toast.success("저장했습니다.");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-medium">프로필</CardTitle>
        <CardDescription>
          마지막 수정: <time dateTime={profile.updated_at}>{formatUpdatedAt(profile.updated_at)}</time>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">이메일</FieldLabel>
              <Input id="email" type="email" value={profile.email ?? ""} readOnly disabled />
              <FieldDescription>이메일은 변경할 수 없습니다.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="display-name">표시 이름</FieldLabel>
              <Input
                id="display-name"
                value={displayName}
                maxLength={50}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </Field>
            <FieldError>{error}</FieldError>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "저장 중..." : "저장"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
