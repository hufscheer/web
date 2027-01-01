import { MutationObserver, QueryClient, type MutationOptions } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import { invalidateOnce, runBatch } from './invalidate-once';

const KEY = ['teams'];

const setup = () => {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const mutate = <T>(mutationFn: (payload: T) => Promise<unknown>, payload: T) =>
    new MutationObserver(client, {
      mutationFn,
      ...invalidateOnce(KEY),
    } as MutationOptions<unknown, Error, T>).mutate(payload);
  const send = (ms: number, error?: string) =>
    mutate(async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      if (error) throw new Error(error);
    }, undefined);
  const batch = (run: () => Promise<void>) => mutate(runBatch, run);
  return { client, invalidate, send, batch };
};

describe('invalidateOnce', () => {
  it('혼자 보낸 요청은 끝날 때 무효화한다', async () => {
    const { invalidate, send } = setup();
    await send(1);
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('묶어서 차례로 보낸 요청은 모두 끝난 뒤 한 번만 무효화한다', async () => {
    const { invalidate, send, batch } = setup();
    await batch(async () => {
      await send(1);
      await send(1);
      expect(invalidate).not.toHaveBeenCalled();
    });
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('차례로 보내다 실패하면 오류를 그대로 던지고 한 번 무효화한다', async () => {
    const { invalidate, send, batch } = setup();
    const third = vi.fn();
    const saving = batch(async () => {
      await send(1);
      await send(1, '실패');
      third();
    });
    await expect(saving).rejects.toThrow('실패');
    expect(third).not.toHaveBeenCalled();
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('동시에 보낸 요청 중 하나가 먼저 실패해도 남은 요청이 끝난 뒤 한 번 무효화한다', async () => {
    const { client, invalidate, send, batch } = setup();
    const saving = batch(async () => {
      await Promise.all([send(1, '실패'), send(20), send(30)]);
    });
    await expect(saving).rejects.toThrow('실패');
    expect(invalidate).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(client.isMutating()).toBe(0));
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('동시에 보낸 요청이 같은 순간에 끝나도 한 번 무효화한다', async () => {
    const { invalidate, send, batch } = setup();
    await batch(async () => {
      await Promise.all([send(0), send(0), send(0)]);
    });
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('넘긴 쿼리 key 를 모두 무효화한다', async () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    await new MutationObserver(client, {
      mutationFn: async () => {},
      ...invalidateOnce(['lineup'], [['lineup'], ['playing']]),
    }).mutate(undefined);
    expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
      ['lineup'],
      ['playing'],
    ]);
  });
});
