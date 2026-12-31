import { getFetcher } from '@hcc/api-base';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { parseHTTPError, UserFacingError } from './http-error';

const failWith = (status: number, body: string) => {
  vi.stubGlobal('fetch', async () => new Response(body, { status }));
  return getFetcher('http://api.test')
    .get('x')
    .catch((error: unknown) => error);
};

describe('parseHTTPError', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('4xx 는 서버가 보낸 문구를 보여 준다', async () => {
    const error = await failWith(400, '{"message":"선발 정원이 찼어요"}');
    await expect(parseHTTPError(error, '대체')).resolves.toBe('선발 정원이 찼어요');
  });

  it('5xx 는 서버가 보낸 문구를 숨긴다', async () => {
    const error = await failWith(500, '{"message":"could not execute statement"}');
    await expect(parseHTTPError(error, '대체')).resolves.toBe(
      '서버에 문제가 있어요. 잠시 후 다시 시도해 주세요.',
    );
  });

  it('문구가 없거나 응답을 받지 못했으면 대체 문구를 보여 준다', async () => {
    await expect(parseHTTPError(await failWith(400, 'not json'), '대체')).resolves.toBe('대체');
    await expect(parseHTTPError(new TypeError('x'), '대체')).resolves.toBe('대체');
  });

  it('UserFacingError 의 문구는 그대로 보여 준다', async () => {
    await expect(parseHTTPError(new UserFacingError('5MB 까지'), '대체')).resolves.toBe('5MB 까지');
  });
});
