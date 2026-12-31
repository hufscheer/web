import { afterEach, describe, expect, it, vi } from 'vitest';

import { getFetcher, HTTPError, NetworkError } from './index';

const stubFetch = (response: Response) => {
  const fetchMock = vi.fn(async (_request: Request) => response);
  vi.stubGlobal('fetch', fetchMock);
  return () => fetchMock.mock.calls[0][0];
};

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: { 'content-type': 'application/json' },
  });

describe('getFetcher', () => {
  const fetcher = getFetcher('http://api.test');

  afterEach(() => vi.unstubAllGlobals());

  it('기본 URL, JSON 헤더, 쿠키 설정을 붙여 요청한다', async () => {
    const requestOf = stubFetch(json({ id: 1 }));

    await expect(fetcher.get('games', { searchParams: { cursor: '', size: 10 } })).resolves.toEqual(
      { id: 1 },
    );

    expect(requestOf().url).toBe('http://api.test/games?cursor=&size=10');
    expect(requestOf().headers.get('content-type')).toBe('application/json');
    expect(requestOf().credentials).toBe('include');
  });

  it('204 응답은 undefined, JSON 이 아닌 응답은 문자열로 돌려준다', async () => {
    stubFetch(new Response(null, { status: 204 }));
    await expect(fetcher.delete('games/1')).resolves.toBeUndefined();

    stubFetch(new Response('https://s3.test/x', { headers: { 'content-type': 'text/plain' } }));
    await expect(fetcher.get('presigned-url')).resolves.toBe('https://s3.test/x');
  });

  it('요청에서 Content-Type 을 undefined 로 주면 multipart 경계를 브라우저가 정한다', async () => {
    const requestOf = stubFetch(json({}));

    await fetcher.post('nl/extract', {
      body: new FormData(),
      headers: { 'Content-Type': undefined },
    });

    expect(requestOf().headers.get('content-type')).toMatch(/^multipart\/form-data; boundary=/);
  });

  it('앱이 넘긴 훅은 실패한 응답에서도 부른다', async () => {
    stubFetch(json({}, { status: 401 }));
    const statuses: number[] = [];
    const withHook = getFetcher('http://api.test', {
      hooks: {
        afterResponse: [
          (_request, _options, response) => {
            statuses.push(response.status);
          },
        ],
      },
    });

    await expect(withHook.get('games')).rejects.toBeInstanceOf(HTTPError);
    expect(statuses).toEqual([401]);
  });

  it('실패한 응답은 다시 시도하지 않고 HTTPError 로 던진다', async () => {
    const fetchMock = vi.fn(async () => json({ message: '없음' }, { status: 503 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetcher.get('games/1')).rejects.toBeInstanceOf(HTTPError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    [400, { message: '정원이 찼어요' }, '정원이 찼어요'],
    [500, { message: 'could not execute statement' }, undefined],
    [500, { message: 'x', displayMessage: '점검 중이에요' }, '점검 중이에요'],
    [400, { message: { code: 1 } }, undefined],
    [400, null, undefined],
  ])('%i 응답 %j 에서 보여 줄 문구만 꺼낸다', async (status, body, userMessage) => {
    stubFetch(json(body, { status }));

    await expect(fetcher.get('games/1')).rejects.toMatchObject({
      response: { status },
      userMessage,
    });
  });

  it('JSON 이 아닌 실패 응답도 HTTPError 로 던진다', async () => {
    stubFetch(new Response('<html>', { status: 502 }));
    await expect(fetcher.get('games/1')).rejects.toBeInstanceOf(HTTPError);
  });

  it('연결이 끊기면 원인을 담은 NetworkError 로 던진다', async () => {
    const cause = new TypeError('Failed to fetch');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(cause));

    const error = await fetcher.get('games/1').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NetworkError);
    expect(error).toHaveProperty('cause', cause);
  });

  it('시간 안에 응답이 없으면 NetworkError 로 던진다', async () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}));

    await expect(fetcher.get('games/1', { timeout: 10 })).rejects.toBeInstanceOf(NetworkError);
  });

  it('취소한 요청은 NetworkError 로 바꾸지 않는다', async () => {
    const aborted = new DOMException('취소', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(aborted));

    await expect(fetcher.get('games/1')).rejects.toBe(aborted);
  });
});
