import { describe, expect, it, vi } from 'vitest';

const load = async () => {
  vi.resetModules();
  const { environmentManager: environment } = await import('@tanstack/react-query');
  const { getQueryClient } = await import('./queryClient');
  return { environment, getQueryClient };
};

describe('getQueryClient', () => {
  it('서버와 브라우저에 같은 기본 옵션을 준다', async () => {
    const { environment, getQueryClient } = await load();

    for (const isServer of [true, false]) {
      environment.setIsServer(() => isServer);
      expect(getQueryClient().getDefaultOptions().queries).toMatchObject({
        staleTime: 60_000,
        retry: 0,
        refetchOnWindowFocus: false,
      });
    }
  });

  it('브라우저에서는 하나만 만들고 서버에서는 요청끼리 나누지 않는다', async () => {
    const { environment, getQueryClient } = await load();

    environment.setIsServer(() => false);
    const browserClient = getQueryClient();
    expect(getQueryClient()).toBe(browserClient);

    // react 의 cache 는 RSC 요청 밖에서는 기억하지 않는다. 모듈 전역에 남지 않는 것만 확인한다
    environment.setIsServer(() => true);
    expect(getQueryClient()).not.toBe(browserClient);
    expect(getQueryClient()).not.toBe(getQueryClient());
  });

  it('staleTime 안의 같은 조회는 한 번만 요청한다', async () => {
    const { environment, getQueryClient } = await load();
    environment.setIsServer(() => true);
    const client = getQueryClient();
    const queryFn = vi.fn(async () => 'league');

    await client.query({ queryKey: ['leagues', 'detail'], queryFn });
    await client.query({ queryKey: ['leagues', 'detail'], queryFn });

    expect(queryFn).toHaveBeenCalledTimes(1);
  });
});
