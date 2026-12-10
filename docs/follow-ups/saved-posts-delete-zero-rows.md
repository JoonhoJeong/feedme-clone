# 저장한 글 삭제가 0행이어도 성공으로 응답

- 증상: `deletePost`가 RLS로 가려진 id나 이미 지운 id에도 `ok: true`를 돌려줘 '삭제했어요' 토스트가 뜬다. 데이터는 안전하다.
- 근거: `features/saved-posts/actions.ts`는 `error`만 확인하고 지워진 행 수를 보지 않는다.
- 다음 단계: `.delete().eq("id", id).select("id")`로 지운 행을 받아 비어 있으면 실패를 돌려준다.
