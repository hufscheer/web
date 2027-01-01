import type { MutationFunctionContext, QueryKey } from '@tanstack/react-query';

/**
 * 같은 key 의 mutation 이 모두 끝났을 때 한 번만 무효화한다. 앞 요청만 반영됐을 수 있어 실패해도 무효화한다.
 * 차례로 보내는 요청은 하나씩 끝나므로, 같은 key 를 쓰는 묶음 mutation(`batch`) 안에서 보내야 한 번이 된다.
 */
export const invalidateOnce = (key: QueryKey, queryKeys: readonly QueryKey[] = [key]) => ({
  mutationKey: key,
  onSettled: async (
    _data: unknown,
    _error: unknown,
    _payload: unknown,
    _onMutateResult: unknown,
    { client }: MutationFunctionContext,
  ) => {
    if (client.isMutating({ mutationKey: key }) > 1) return;
    await Promise.all(queryKeys.map((queryKey) => client.invalidateQueries({ queryKey })));
  },
});

/** 묶음 mutation 의 mutationFn. 저장 한 번에 보내는 요청들을 받아 실행한다 */
export const runBatch = (send: () => Promise<void>) => send();
