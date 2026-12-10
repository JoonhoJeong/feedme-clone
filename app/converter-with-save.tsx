"use client";

import { Converter } from "@/features/url-to-markdown/converter";
import { SaveButton, SaveLoginPrompt } from "@/features/saved-posts/save-button";

/** 변환기와 저장 기능은 서로 모른다. 홈 화면이 둘을 이어 준다. */
export function ConverterWithSave({ signedIn }: { signedIn: boolean }) {
  return (
    <Converter
      renderActions={(post) => (signedIn ? <SaveButton key={post.url} post={post} /> : <SaveLoginPrompt />)}
    />
  );
}
